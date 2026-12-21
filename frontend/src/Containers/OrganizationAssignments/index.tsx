import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Divider,
  FormControl,
  FormLabel,
  Input,
  Option,
  Select,
  Stack,
  Textarea,
  Typography,
} from '@mui/joy';
import { apiClient } from '../../queryClient';
import { OrganizationAdminLayout } from '../OrganizationAdmin/OrganizationAdminLayout';

type ProfileFunction = {
  id: string;
  code: string;
  name: string;
};

type JobProfile = {
  id: string;
  code: string;
  title: string;
  functions: ProfileFunction[];
};

type Project = { id: string; name: string };

type AssignmentFunction = ProfileFunction & {
  profileId: string | null;
  profileTitle: string | null;
  startDate: string | null;
  endDate: string | null;
};

type FunctionAssignment = {
  id: string;
  userId: string;
  username: string;
  projectId: string | null;
  projectName: string | null;
  startDate: string;
  endDate: string | null;
  isActing: boolean;
  note: string | null;
  functions: AssignmentFunction[];
};

type ProjectOverview = { projects: Project[] };

const today = () => new Date().toISOString().slice(0, 10);

export const Component = () => {
  const queryClient = useQueryClient();
  const [username, setUsername] = useState('');
  const [projectId, setProjectId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState('');
  const [isActing, setIsActing] = useState(false);
  const [note, setNote] = useState('');
  const [functionIds, setFunctionIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  const profilesQuery = useQuery<JobProfile[]>(
    ['organization-job-profiles'],
    () => apiClient.get('/organization/profiles'),
  );
  const assignmentsQuery = useQuery<FunctionAssignment[]>(
    ['organization-function-assignments'],
    () => apiClient.get('/organization/function-assignments'),
  );
  const projectsQuery = useQuery<ProjectOverview>(
    ['organization-projects-for-assignments'],
    () => apiClient.get('/projects/administration/overview'),
  );

  const profiles = profilesQuery.data ?? [];
  const projects = projectsQuery.data?.projects ?? [];
  const availableFunctionIds = useMemo(
    () => new Set(profiles.flatMap(profile => profile.functions.map(item => item.id))),
    [profiles],
  );

  const refresh = async () => {
    await queryClient.invalidateQueries(['organization-function-assignments']);
  };

  const createAssignment = useMutation(
    () => apiClient.post('/organization/function-assignments', {
      userId: username.trim(),
      projectId: projectId || null,
      startDate,
      endDate: endDate || null,
      isActing,
      note: note.trim() || null,
      functionIds,
    }),
    {
      onSuccess: async () => {
        setUsername('');
        setProjectId(null);
        setStartDate(today());
        setEndDate('');
        setIsActing(false);
        setNote('');
        setFunctionIds([]);
        setError('');
        await refresh();
      },
      onError: (reason: Error) => setError(reason.message),
    },
  );

  const endAssignment = useMutation(
    ({ assignmentId, date }: { assignmentId: string; date: string }) =>
      apiClient.patch(`/organization/function-assignments/${assignmentId}`, { endDate: date }),
    {
      onSuccess: refresh,
      onError: (reason: Error) => setError(reason.message),
    },
  );

  const toggleFunction = (id: string, checked: boolean) => {
    setFunctionIds(current => {
      if (!checked) return current.filter(item => item !== id);
      if (current.includes(id)) return current;
      return [...current, id];
    });
  };

  const assignments = assignmentsQuery.data ?? [];

  return (
    <OrganizationAdminLayout
      activeSection="assignments"
      title="Affectations"
      breadcrumbs={[
        { id: 'organization', to: '/organization/overview', label: 'Organisation' },
        { id: 'assignments', to: '/organization/assignments', label: 'Affectations' },
      ]}
    >
      <Stack spacing={2.5}>
        <Box>
          <Typography level="h1">Affectations</Typography>
          <Typography level="body-md" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Affectez une personne à une sélection de fonctions. Une affectation peut couvrir
            une partie d’une fiche ou regrouper des fonctions issues de plusieurs fiches.
          </Typography>
        </Box>

        {error && (
          <Alert color="danger" endDecorator={
            <Button size="sm" variant="plain" color="danger" onClick={() => setError('')}>
              Fermer
            </Button>
          }>
            {error}
          </Alert>
        )}

        <Card variant="outlined" sx={{ gap: 1.5 }}>
          <Typography level="title-lg">Nouvelle affectation</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 1.5 }}>
            <FormControl required>
              <FormLabel>Identifiant utilisateur</FormLabel>
              <Input value={username} onChange={event => setUsername(event.target.value)} placeholder="Nom d’utilisateur KHI" />
            </FormControl>
            <FormControl>
              <FormLabel>Projet (facultatif)</FormLabel>
              <Select value={projectId} onChange={(_event, value) => setProjectId(value)} placeholder="Organisation globale">
                <Option value="">Organisation globale</Option>
                {projects.map(project => <Option key={project.id} value={project.id}>{project.name}</Option>)}
              </Select>
            </FormControl>
            <FormControl>
              <FormLabel>Début</FormLabel>
              <Input type="date" value={startDate} onChange={event => setStartDate(event.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel>Fin (facultative)</FormLabel>
              <Input type="date" value={endDate} onChange={event => setEndDate(event.target.value)} />
            </FormControl>
            <FormControl sx={{ gridColumn: { md: 'span 2' } }}>
              <FormLabel>Note</FormLabel>
              <Textarea minRows={1} value={note} onChange={event => setNote(event.target.value)} />
            </FormControl>
          </Box>
          <Checkbox checked={isActing} onChange={event => setIsActing(event.target.checked)} label="Affectation en intérim" />

          <Divider />
          <Typography level="title-sm">Fonctions exercées</Typography>
          {profilesQuery.isLoading && <Typography level="body-sm">Chargement des fiches…</Typography>}
          {profiles.map(profile => {
            const profileFunctions = profile.functions.filter(item => availableFunctionIds.has(item.id));
            if (!profileFunctions.length) return null;
            return (
              <Box key={profile.id} sx={{ display: 'grid', gap: 0.75 }}>
                <Typography level="body-sm" fontWeight="lg">{profile.title}</Typography>
                {profileFunctions.map(item => (
                  <Checkbox
                    key={item.id}
                    checked={functionIds.includes(item.id)}
                    onChange={event => toggleFunction(item.id, event.target.checked)}
                    label={`${item.name} · ${item.code}`}
                  />
                ))}
              </Box>
            );
          })}
          {profiles.length === 0 && !profilesQuery.isLoading && (
            <Typography level="body-sm" color="neutral">Créez d’abord des fiches de poste et rattachez-y des fonctions.</Typography>
          )}
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
            <Typography level="body-xs" color="neutral">{functionIds.length} fonction(s) sélectionnée(s)</Typography>
            <Button
              disabled={!username.trim() || !startDate || functionIds.length === 0 || createAssignment.isLoading}
              loading={createAssignment.isLoading}
              onClick={() => createAssignment.mutate()}
            >
              Créer l’affectation
            </Button>
          </Stack>
        </Card>

        <Stack spacing={1.5}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography level="title-lg">Historique des affectations</Typography>
            <Chip variant="soft">{assignments.length} affectation(s)</Chip>
          </Stack>
          {assignmentsQuery.isLoading && <Typography level="body-sm">Chargement…</Typography>}
          {assignmentsQuery.isError && <Alert color="danger">Impossible de charger les affectations.</Alert>}
          {assignments.map(assignment => {
            const upcoming = assignment.startDate > today();
            const active = !upcoming && (!assignment.endDate || assignment.endDate >= today());
            let statusLabel = 'Terminée';
            if (upcoming) statusLabel = 'À venir';
            else if (active) statusLabel = 'En cours';
            return (
              <Card key={assignment.id} variant="outlined" sx={{ gap: 1 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={1}>
                  <Box>
                    <Typography level="title-md">
                      {assignment.username}
                      {assignment.isActing ? ' · Intérim' : ''}
                    </Typography>
                    <Typography level="body-xs" color="neutral">
                      {assignment.projectName ?? 'Organisation globale'} · Du {assignment.startDate} au {assignment.endDate ?? 'sans date de fin'}
                    </Typography>
                  </Box>
                  <Stack direction="row" gap={1} alignItems="center">
                    <Chip color={active ? 'success' : 'neutral'} variant="soft">
                      {statusLabel}
                    </Chip>
                    {active && (
                      <Button
                        size="sm"
                        color="warning"
                        variant="outlined"
                        loading={endAssignment.isLoading}
                        onClick={() => endAssignment.mutate({ assignmentId: assignment.id, date: today() })}
                      >
                        Terminer aujourd’hui
                      </Button>
                    )}
                  </Stack>
                </Stack>
                <Divider />
                <Stack direction="row" gap={0.75} flexWrap="wrap">
                  {assignment.functions.map(item => (
                    <Chip key={item.id} size="sm" variant="soft">
                      {item.profileTitle ? `${item.profileTitle} — ` : ''}{item.name}
                    </Chip>
                  ))}
                  {assignment.functions.length === 0 && (
                    <Typography level="body-xs" color="warning">Aucune fonction associée (affectation historique à compléter).</Typography>
                  )}
                </Stack>
                {assignment.note && <Typography level="body-xs" color="neutral">{assignment.note}</Typography>}
              </Card>
            );
          })}
        </Stack>
      </Stack>
    </OrganizationAdminLayout>
  );
};
