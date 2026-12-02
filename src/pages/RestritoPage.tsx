import React, { useEffect } from 'react';

import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import { AreaRestritaDashboard } from '../components/AreaRestritaDashboard';
import { destinoPosLoginInterno, isPerfilInterno } from '../lib/permissoes';



export default function RestritoPage() {

  const { usuario, carregando } = useAuth();

  const navigate = useNavigate();



  useEffect(() => {

    if (carregando) return;

    if (!usuario) {

      navigate('/login?destino=restrito', { replace: true });

      return;

    }

    if (usuario && isPerfilInterno(usuario.perfilAcesso)) {

      navigate(destinoPosLoginInterno(usuario.perfilAcesso), { replace: true });

    }

  }, [usuario, carregando, navigate]);



  if (carregando && !usuario) {

    return (

      <div className="min-h-screen bg-[#112038] flex items-center justify-center text-white text-sm">

        Verificando sessão...

      </div>

    );

  }



  if (!usuario || isPerfilInterno(usuario.perfilAcesso)) {

    return (

      <div className="min-h-screen bg-[#112038] flex items-center justify-center text-white text-sm">

        Redirecionando...

      </div>

    );

  }



  return <AreaRestritaDashboard aoVoltarParaSitePublico={() => navigate('/')} />;

}

