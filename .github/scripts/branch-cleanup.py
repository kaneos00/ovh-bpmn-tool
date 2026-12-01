#!/usr/bin/env python3
"""Conservative GitHub branch inventory and explicitly approved cleanup."""
import csv, json, os, subprocess, sys
from datetime import datetime, timezone

REPO = os.environ["GH_REPO"]
BASE = "stable/v0.8"
MODE = os.environ.get("CLEANUP_MODE", "preview")
CONFIRMATION = os.environ.get("CLEANUP_CONFIRMATION", "")
# Scope volontairement figé sur les 20 branches explicitement autorisées par l'utilisateur.
# Les critères de sécurité sont recalculés à chaque exécution ; aucune autre branche
# devenue candidate entre-temps ne sera ajoutée automatiquement.
AUTHORIZED_BRANCHES = {
    "feat/demo-organisation-processes",
    "feat/documented-source-personal-data",
    "feat/evolutions-44-54-modeler-safety",
    "feat/explorer-navigation-indicators",
    "feat/issue-72-recherche-unifiee",
    "feat/v2-organization-mockup-ui",
    "feature/bpmn-hierarchical-navigation",
    "feature/raci-v0.5",
    "feature/raci-viewer-fix",
    "fix/check-7-8-tree-breadcrumb-2026-10-25",
    "fix/check-point-2-panels-gateway-colors-2026-10-24",
    "fix/v2.2-check-6-14-2026-10-25",
    "fix/v2.2-check-6-14-final-2026-10-25",
    "fix/v2.2-checks-1-14-final-2026-10-25",
    "fix/viewer-left-explorer-2026-10-22",
    "integration/v08-home-dashboard-job-position",
    "refactor/v2.5-explorer-performance",
    "test/v2.2-regression-suite-2026-10-24",
    "v2.4",
    "work/v2.2-check-validation-2026-10-23",
}

PROTECTED_EXACT = {
    "main", "stable/v0.8", "V0.1", "V0.2", "V0.3", "V0.4",
    "V0.5", "V0.6", "V0.7", "V0.8",
    "work/v0.8-reusable-datagrid", "feat/shared-ag-grid-component",
    "feat/project-level-documented-information", "feat/issue-129-documentary-registry",
    "feat/documented-information-shared-datagrid", "feat/issue-129-fiche-de-poste",
    "feat/job-functions-positions-ag-grid-poc", "feat/job-functions-positions-module",
    "fix-v08-issue169-current", "fix/recette-v0.8-viewer-navigation",
    "reference/it-company-resettable", "planning/admin-ux-v0.10",
    "planning/v1.0-from-v0.8",
}

def run(args, check=True):
    return subprocess.run(args, text=True, capture_output=True, check=check).stdout.strip()

def api_json(endpoint):
    return json.loads(run(["gh", "api", "--paginate", endpoint]))

def is_protected(name):
    return name in PROTECTED_EXACT or name.startswith("release/") or name.startswith("production/")

def snapshot():
    names = run(["gh", "api", "--paginate", f"repos/{REPO}/branches?per_page=100", "--jq", ".[].name"]).splitlines()
    prs = json.loads(run(["gh", "pr", "list", "--repo", REPO, "--state", "open",
                          "--limit", "1000", "--json", "number,title,headRefName,baseRefName,url"]) or "[]")
    used = {}
    for pr in prs:
        for field in ("headRefName", "baseRefName"):
            branch = pr.get(field)
            if branch:
                used.setdefault(branch, []).append(pr)
    return names, used

def classify(name, used):
    if is_protected(name):
        return "KEEP_PROTECTED", "Branche de référence ou chantier protégé"
    if name in used:
        refs = ", ".join(f"#{p['number']}" for p in used[name])
        return "KEEP_OPEN_PR_DEPENDENCY", f"Utilisée comme branche source ou base par {refs}"
    sha = run(["git", "rev-parse", f"refs/remotes/origin/{name}"], check=False)
    if not sha:
        return "MISSING", "Branche absente ou non récupérable"
    code = subprocess.run(["git", "merge-base", "--is-ancestor", sha, f"origin/{BASE}"],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode
    if code == 0:
        return "DELETE_CANDIDATE", f"Tête déjà intégrée dans {BASE}, aucune PR ouverte dépendante"
    return "REVIEW_NOT_IN_STABLE", f"Tête non intégrée dans {BASE}"

def main():
    run(["git", "fetch", "--no-tags", "origin", f"+refs/heads/*:refs/remotes/origin/*"])
    names, used = snapshot()
    rows = []
    for name in names:
        cls, reason = classify(name, used)
        sha = run(["git", "rev-parse", f"refs/remotes/origin/{name}"], check=False) or ""
        rows.append({"branch": name, "classification": cls, "head_sha": sha, "reason": reason})
    rows.sort(key=lambda r: (r["classification"], r["branch"]))

    if MODE == "preview":
        with open("branch-cleanup.csv", "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=["branch", "classification", "head_sha", "reason"])
            w.writeheader()
            w.writerows(rows)
        candidates = [r for r in rows if r["classification"] == "DELETE_CANDIDATE"]
        lines = [
            "# Prévisualisation du nettoyage des branches", "",
            f"- Dépôt : {REPO}", f"- Référence : {BASE}",
            f"- Généré (UTC) : {datetime.now(timezone.utc).isoformat()}",
            f"- Branches contrôlées : **{len(rows)}**",
            f"- Candidates actuelles : **{len(candidates)}**", "",
            "> Prévisualisation en lecture seule : aucune branche n'a été modifiée ou supprimée.",
            "> Une candidate doit être intégrée dans stable/v0.8 et ne doit être utilisée par aucune PR ouverte.",
            "", "## Candidates à examiner", "",
        ]
        if candidates:
            lines += ["| Branche | SHA de tête | Motif |", "|---|---|---|"]
            lines += [f"| {r['branch']} | {r['head_sha'][:12]} | {r['reason']} |" for r in candidates]
        else:
            lines.append("_Aucune candidate._")
        lines += ["", "## Branches conservées ou à examiner", "",
                  "| Classification | Branche | Motif |", "|---|---|---|"]
        lines += [f"| {r['classification']} | {r['branch']} | {r['reason']} |"
                  for r in rows if r["classification"] != "DELETE_CANDIDATE"]
        report = "\n".join(lines) + "\n"
        with open("branch-cleanup.md", "w", encoding="utf-8") as f:
            f.write(report)
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write(report)
        print(report)
        return

    if MODE != "delete" or CONFIRMATION != "DELETE BRANCHES":
        raise SystemExit("Confirmation incorrecte ou mode invalide. Aucune suppression effectuée.")
    requested = sorted(set(x.strip() for x in REQUESTED.replace(",", "\n").splitlines() if x.strip()))
    if not requested:
        raise SystemExit("Aucune branche sélectionnée. Aucune suppression effectuée.")
    by_name = {r["branch"]: r for r in rows}
    rejected = []
    for name in requested:
        row = by_name.get(name)
        if row is None:
            rejected.append(f"{name}: branche introuvable")
        elif row["classification"] != "DELETE_CANDIDATE":
            rejected.append(f"{name}: refusée ({row['classification']}) — {row['reason']}")
    if rejected:
        raise SystemExit("Précontrôle refusé ; aucune suppression effectuée:\n- " + "\n- ".join(rejected))
    print(f"Précontrôle réussi : {len(requested)} branche(s) autorisées et toujours candidates.")
    for name in requested:
        run(["gh", "api", "--method", "DELETE", f"repos/{REPO}/git/refs/heads/{name}"])
        print(f"SUPPRIMÉE : {name}")
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
        f.write("\n## Suppressions effectuées\n\n" + "\n".join(f"- {n}" for n in requested) + "\n")

if __name__ == "__main__":
    main()
