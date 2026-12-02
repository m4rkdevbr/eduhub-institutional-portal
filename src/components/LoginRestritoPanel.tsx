import React, { useState, useEffect, useRef } from 'react';

import { useNavigate, Link, useSearchParams } from 'react-router-dom';

import { Lock, KeyRound, LayoutGrid, Building2, Settings } from 'lucide-react';

import { toast } from 'sonner';

import { useAuth } from '../context/AuthContext';
import { destinoPosLoginInterno, isPerfilInterno } from '../lib/permissoes';



type DestinoLogin = 'restrito' | 'cms' | 'admin';



const demoHabilitado = import.meta.env.DEV;



export const LoginRestritoPanel: React.FC = () => {

  const { login, usuario, carregando } = useAuth();

  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const destinoParam = searchParams.get('destino');

  const sessaoRedirecionadaRef = useRef(false);

  const [destinoLogin, setDestinoLogin] = useState<DestinoLogin>(() => {

    if (destinoParam === 'cms') return 'cms';

    if (destinoParam === 'admin') return 'admin';

    return 'restrito';

  });

  const [emailLoginInput, setEmailLoginInput] = useState('');

  const [senhaLoginInput, setSenhaLoginInput] = useState('');

  const [erroLoginMensagem, setErroLoginMensagem] = useState('');

  const [enviandoLogin, setEnviandoLogin] = useState(false);



  useEffect(() => {

    if (destinoParam === 'cms') setDestinoLogin('cms');

    else if (destinoParam === 'admin') setDestinoLogin('admin');

    else if (destinoParam === 'restrito') setDestinoLogin('restrito');

  }, [destinoParam]);



  const redirecionarAposLogin = (perfil: string) => {

    if (isPerfilInterno(perfil)) {

      navigate(destinoPosLoginInterno(perfil, destinoLogin), { replace: true });

      return;

    }



    if (destinoLogin === 'cms' || destinoLogin === 'admin') {

      toast.error('CMS e Admin são exclusivos da equipe Acme.');

      navigate('/restrito', { replace: true });

      return;

    }



    navigate('/restrito', { replace: true });

  };



  useEffect(() => {

    if (carregando || !usuario || sessaoRedirecionadaRef.current) return;

    sessaoRedirecionadaRef.current = true;

    redirecionarAposLogin(usuario.perfilAcesso);

  }, [carregando, usuario, destinoLogin, navigate]);



  const submeterLogin = async (e: React.FormEvent) => {

    e.preventDefault();

    setEnviandoLogin(true);

    setErroLoginMensagem('');

    try {

      const usuarioLogado = await login(emailLoginInput, senhaLoginInput);

      sessaoRedirecionadaRef.current = true;

      toast.success('Autenticação realizada');

      redirecionarAposLogin(usuarioLogado.perfilAcesso);

    } catch (err: unknown) {

      const data = (err as { response?: { data?: { message?: string; code?: string } } })?.response?.data;

      if (data?.code === 'SENHA_PENDENTE') {

        setErroLoginMensagem('Senha ainda não definida. Acesse /configurar-acesso.');

      } else {

        setErroLoginMensagem(data?.message || 'Credenciais inválidas ou servidor indisponível.');

      }

    } finally {

      setEnviandoLogin(false);

    }

  };



  const loginRapidoDemo = async (tipoPerfil: 'municipioExemplo' | 'pedagogico' | 'auditor') => {

    if (!demoHabilitado) return;

    const demoSenha = import.meta.env.DEV ? 'demo2024' : '';

    const credenciais = {

      municipioExemplo: { email: 'gestor.educacao@municipio-exemplo.mg.gov.br', senha: demoSenha },

      pedagogico: { email: 'mariana.alves@redeprivada.edu.br', senha: demoSenha },

      auditor: { email: 'admin@acme-educacao.example', senha: demoSenha },

    };

    const c = credenciais[tipoPerfil];

    try {

      const usuarioLogado = await login(c.email, c.senha);

      sessaoRedirecionadaRef.current = true;

      toast.success('Acesso demo liberado');

      redirecionarAposLogin(usuarioLogado.perfilAcesso);

    } catch {

      toast.error('API indisponível — verifique se o backend está rodando na porta 5000');

    }

  };



  if (carregando && !usuario) {

    return (

      <div className="min-h-screen bg-[#0B1526] flex items-center justify-center text-white text-sm">

        Carregando portal de acesso...

      </div>

    );

  }



  return (

    <div className="min-h-screen bg-[#0B1526] text-white flex flex-col">

      <div className="py-6 px-4 border-b border-[#C5A059]/20 max-w-4xl mx-auto w-full">

        <Link to="/" className="text-xs text-slate-400 hover:text-[#D4AF37] inline-flex items-center gap-1">

          ← Voltar ao Hub de Notícias

        </Link>

      </div>



      <section id="areaRestritaSecaoLogin" className="flex-1 py-12 sm:py-16 flex items-center">

        <div id="containerLoginRestrito" className="max-w-4xl mx-auto px-4 sm:px-6 w-full">

          <div className="text-center max-w-xl mx-auto mb-8">

            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#162846] border border-[#C5A059]/30 text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-3">

              <Lock className="w-3.5 h-3.5" />

              <span>Ambiente Seguro Autenticado</span>

            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">

              Acesso Institucional Acme

            </h1>

            <p className="mt-2 text-xs sm:text-sm text-slate-300">

              Escolha o destino e autentique-se com credenciais corporativas ou @gov.br.

            </p>

          </div>



          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8 max-w-3xl mx-auto">

            {[

              { id: 'restrito' as const, icon: Building2, titulo: 'Portal Restrito', sub: 'Gestores e clientes' },

              { id: 'cms' as const, icon: LayoutGrid, titulo: 'CMS Editorial', sub: 'Equipe Acme' },

              { id: 'admin' as const, icon: Settings, titulo: 'Admin Operacional', sub: 'Leads, links, newsletter' },

            ].map((item) => (

              <button

                key={item.id}

                type="button"

                onClick={() => setDestinoLogin(item.id)}

                className={`text-left p-4 rounded-2xl border transition-all ${

                  destinoLogin === item.id

                    ? 'bg-[#162846] border-[#C5A059] shadow-lg'

                    : 'bg-[#112038]/60 border-[#1E365D] hover:border-[#C5A059]/40'

                }`}

              >

                <div className="flex items-center gap-2 mb-1">

                  <item.icon className="w-4 h-4 text-[#D4AF37]" />

                  <span className="text-xs font-bold uppercase tracking-wider">{item.titulo}</span>

                </div>

                <p className="text-[11px] text-slate-400">{item.sub}</p>

              </button>

            ))}

          </div>



          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">

            <div className="md:col-span-7 bg-[#162846] border border-[#C5A059]/30 rounded-2xl p-6 sm:p-8 shadow-xl">

              <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center space-x-2">

                <KeyRound className="w-4 h-4 text-[#D4AF37]" />

                <span>Credenciais Institucionais</span>

              </h2>



              <form onSubmit={submeterLogin} className="space-y-4">

                <div>

                  <label className="block text-xs font-medium text-slate-300 mb-1">E-mail Institucional:</label>

                  <input

                    type="email"

                    required

                    value={emailLoginInput}

                    onChange={(e) => setEmailLoginInput(e.target.value)}

                    className="w-full px-3.5 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white focus:outline-none focus:border-[#C5A059]"

                  />

                </div>

                <div>

                  <label className="block text-xs font-medium text-slate-300 mb-1">Senha:</label>

                  <input

                    type="password"

                    required

                    value={senhaLoginInput}

                    onChange={(e) => setSenhaLoginInput(e.target.value)}

                    className="w-full px-3.5 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white focus:outline-none focus:border-[#C5A059]"

                  />

                </div>

                {erroLoginMensagem && (

                  <div className="p-2.5 bg-red-900/40 border border-red-700 rounded-xl text-xs text-red-300">{erroLoginMensagem}</div>

                )}

                <button

                  type="submit"

                  disabled={enviandoLogin}

                  className="w-full py-3 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#D4AF37] hover:to-[#C5A059] disabled:opacity-60 text-[#0E1B33] font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"

                >

                  <Lock className="w-4 h-4" />

                  <span>{enviandoLogin ? 'Autenticando...' : 'Entrar'}</span>

                </button>

              </form>

              <div className="mt-4 pt-4 border-t border-[#1E365D] text-[11px] text-slate-400 text-center space-y-2">

                <div>

                  <Link to="/esqueci-senha" className="text-[#D4AF37] hover:underline">

                    Esqueci minha senha

                  </Link>

                </div>

                <div>

                  <Link to="/configurar-acesso" className="text-slate-400 hover:text-[#D4AF37]">

                    Configurar senha inicial (produção)

                  </Link>

                </div>

              </div>

            </div>



            {demoHabilitado && (

              <div className="md:col-span-5 bg-[#112038] border border-[#C5A059]/30 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-lg">

                <div>

                  <span className="text-[11px] font-bold text-[#D4AF37] uppercase tracking-wider block mb-2">Demonstração (dev)</span>

                  <div className="space-y-2.5">

                    {[

                      { id: 'municipioExemplo' as const, letra: 'M', titulo: 'Prefeitura de Município Exemplo - MG', sub: 'Gestor público' },

                      { id: 'pedagogico' as const, letra: 'P', titulo: 'Rede Privada', sub: 'Equipe pedagógica' },

                      { id: 'auditor' as const, letra: 'A', titulo: 'Equipe Acme', sub: 'CMS + Admin' },

                    ].map((perfil) => (

                      <button

                        key={perfil.id}

                        type="button"

                        onClick={() => loginRapidoDemo(perfil.id)}

                        className="w-full text-left p-3 rounded-xl bg-[#162846] hover:bg-[#1E365D] border border-[#C5A059]/20 transition-all flex items-center space-x-3 group"

                      >

                        <div className="w-7 h-7 rounded-lg bg-[#C5A059]/20 text-[#D4AF37] flex items-center justify-center font-bold text-xs">{perfil.letra}</div>

                        <div>

                          <span className="text-xs font-bold text-white block group-hover:text-[#D4AF37]">{perfil.titulo}</span>

                          <span className="text-[10px] text-slate-400">{perfil.sub}</span>

                        </div>

                      </button>

                    ))}

                  </div>

                </div>

              </div>

            )}

          </div>

        </div>

      </section>

    </div>

  );

};

