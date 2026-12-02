import React from 'react';
import { RequireEquipeInterna, ShellEquipeInterna } from '../components/RequireEquipeInterna';
import { CmsHubPanel } from '../components/cms/CmsHubPanel';

export default function CmsPage() {
  return (
    <RequireEquipeInterna titulo="CMS Editorial" permissao="cms.ver">
      <ShellEquipeInterna titulo="CMS — Conteúdo do Hub" abaAtiva="cms">
        <CmsHubPanel />
      </ShellEquipeInterna>
    </RequireEquipeInterna>
  );
}
