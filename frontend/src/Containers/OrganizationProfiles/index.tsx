import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import {
  Alert,
  Box,
  Button,
  Card,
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

type JobFunction = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  active?: boolean;
};

type ProfileFunction = JobFunction & { sortOrder: number };

type JobProfile = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  active: boolean;
  functions: ProfileFunction[];
};

export const Component = () => {
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [functionDrafts, setFunctionDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const profilesQuery = useQuery<JobProfile[]>(
    ['organization-job-profiles'],
    () => apiClient.get('/organization/profiles'),
  );
  const functionsQuery = useQuery<JobFunction[]>(
    ['job-architecture-functions'],
    () => apiClient.get('/job-architecture/functions'),
  );

  const profiles = profilesQuery.data ?? [];
  const functions = functionsQuery.data ?? [];
  const linkedFunctionIds = useMemo(
    () => new Set(profiles.flatMap(profile => profile.functions.map(item => item.id))),
    [profiles],
  );
  const availableFunctions = functions.filter(
    item => item.active !== false && !linkedFunctionIds.has(item.id),
  );

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries(['organization-job-profiles']),
      queryClient.invalidateQueries(['job-architecture-functions']),
    ]);
  };

  const createProfile = useMutation(
    () => apiClient.post('/organization/profiles', {
      code: code.trim(),
      title: title.trim(),
      description: description.trim() || null,
    }),
    {
      onSuccess: async () => {
        setCode('');
        setTitle('');
        setDescription('');
        setError('');
        await refresh();
      },
      onError: (reason: Error) => setError(reason.message),
    },
  );

  const addFunction = useMutation(
    ({ profileId, functionId }: { profileId: string; functionId: string }) =>
      apiClient.post(`/organization/profiles/${profileId}/functions`, { functionId }),
    {
      onSuccess: async (_result, variables) => {
        setFunctionDrafts(current => ({ ...current, [variables.profileId]: '' }));
        setError('');
        await refresh();
      },
      onError: (reason: Error) => setError(reason.message),
    },
  );

  const removeFunction = useMutation(
    ({ profileId, functionId }: { profileId: string; functionId: string }) =>
      apiClient.remove(`/organization/profiles/${profileId}/functions/${functionId}`),
    {
      onSuccess: async () => {
        setError('');
        await refresh();
      },
      onError: (reason: Error) => setError(reason.message),
    },
  );

  const updateProfile = useMutation(
    ({ profileId, active }: { profileId: string; active: boolean }) =>
      apiClient.patch(`/organization/profiles/${profileId}`, { active }),
    {
      onSuccess: refresh,
      onError: (reason: Error) => setError(reason.message),
    },
  );

  return (
    <OrganizationAdminLayout
      activeSection="profiles"
      title="Fiches de poste"
      breadcrumbs={[
        { id: 'organization', to: '/organization/overview', label: 'Organisation' },
        { id: 'profiles', to: '/organization/profiles', label: 'Fiches de poste' },
      ]}
    >
      <Stack spacing={2.5}>
        <Box>
          <Typography level="h1">Fiches de poste</Typography>
          <Typography level="body-md" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Les fiches décrivent l’organisation théorique. Elles regroupent des fonctions,
            sans titulaire permanent : les personnes sont affectées directement aux fonctions.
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
        {profilesQuery.isError && <Alert color="danger">Impossible de charger les fiches de poste.</Alert>}
        {functionsQuery.isError && <Alert color="danger">Impossible de charger les fonctions.</Alert>}

        <Card variant="outlined" sx={{ gap: 1.5 }}>
          <Typography level="title-lg">Créer une fiche de poste</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '180px 1fr' }, gap: 1.5 }}>
            <FormControl required>
              <FormLabel>Code</FormLabel>
              <Input value={code} onChange={event => setCode(event.target.value)} placeholder="CHEF-PROJET" />
            </FormControl>
            <FormControl required>
              <FormLabel>Intitulé</FormLabel>
              <Input value={title} onChange={event => setTitle(event.target.value)} placeholder="Chef de projet" />
            </FormControl>
          </Box>
          <FormControl>
            <FormLabel>Description</FormLabel>
            <Textarea minRows={2} value={description} onChange={event => setDescription(event.target.value)} />
          </FormControl>
          <Box>
            <Button
              disabled={!code.trim() || !title.trim() || createProfile.isLoading}
              loading={createProfile.isLoading}
              onClick={() => createProfile.mutate()}
            >
              Créer la fiche
            </Button>
          </Box>
        </Card>

        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography level="title-lg">Référentiel des fiches</Typography>
            <Chip variant="soft">{profiles.length} fiche(s)</Chip>
          </Stack>
          {profilesQuery.isLoading && <Typography level="body-sm">Chargement…</Typography>}
          {!profilesQuery.isLoading && profiles.length === 0 && (
            <Card variant="outlined">
              <Typography level="body-sm" color="neutral">Aucune fiche de poste. Créez la première fiche ci-dessus.</Typography>
            </Card>
          )}
          {profiles.map(profile => (
            <Card key={profile.id} variant="outlined" sx={{ gap: 1.5 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} gap={1}>
                <Box>
                  <Typography level="title-lg">{profile.title}</Typography>
                  <Typography level="body-xs" color="neutral">{profile.code}</Typography>
                  {profile.description && <Typography level="body-sm" sx={{ mt: 0.5 }}>{profile.description}</Typography>}
                </Box>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Chip color={profile.active ? 'success' : 'neutral'} variant="soft">
                    {profile.active ? 'Active' : 'Inactive'}
                  </Chip>
                  <Button
                    size="sm"
                    variant="outlined"
                    color={profile.active ? 'warning' : 'success'}
                    loading={updateProfile.isLoading}
                    onClick={() => updateProfile.mutate({ profileId: profile.id, active: !profile.active })}
                  >
                    {profile.active ? 'Désactiver' : 'Réactiver'}
                  </Button>
                </Stack>
              </Stack>

              <Divider />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography level="title-sm">Fonctions / responsabilités</Typography>
                <Chip size="sm" variant="soft">{profile.functions.length} fonction(s)</Chip>
              </Stack>
              {profile.functions.length === 0 && (
                <Typography level="body-sm" color="neutral">Aucune fonction rattachée à cette fiche.</Typography>
              )}
              {profile.functions.map(item => (
                <Stack key={item.id} direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography level="body-sm">{item.name}</Typography>
                    <Typography level="body-xs" color="neutral">{item.code}</Typography>
                  </Box>
                  <Button
                    size="sm"
                    color="danger"
                    variant="plain"
                    loading={removeFunction.isLoading}
                    onClick={() => removeFunction.mutate({ profileId: profile.id, functionId: item.id })}
                  >
                    Retirer
                  </Button>
                </Stack>
              ))}

              <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'end' }} gap={1}>
                <FormControl sx={{ flex: 1 }}>
                  <FormLabel>Ajouter une fonction existante</FormLabel>
                  <Select
                    value={functionDrafts[profile.id] ?? ''}
                    onChange={(_event, value) => setFunctionDrafts(current => ({
                      ...current,
                      [profile.id]: value ?? '',
                    }))}
                    placeholder="Sélectionner une fonction"
                  >
                    {availableFunctions.map(item => (
                      <Option key={item.id} value={item.id}>{item.name} · {item.code}</Option>
                    ))}
                  </Select>
                </FormControl>
                <Button
                  disabled={!functionDrafts[profile.id] || addFunction.isLoading || !profile.active}
                  loading={addFunction.isLoading}
                  onClick={() => addFunction.mutate({
                    profileId: profile.id,
                    functionId: functionDrafts[profile.id],
                  })}
                >
                  Ajouter
                </Button>
              </Stack>
            </Card>
          ))}
        </Stack>
      </Stack>
    </OrganizationAdminLayout>
  );
};
