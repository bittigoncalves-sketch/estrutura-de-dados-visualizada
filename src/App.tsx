/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRightLeft, 
  ArrowRight, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Search, 
  Send, 
  Code,
  User,
  Hash,
  MapPin,
  Phone,
  ChevronRight,
  Play,
  RotateCcw
} from 'lucide-react';

// Interfaces
interface Student {
  id: string; // Matrícula
  name: string;
  address: string;
  phone: string;
}

interface ListNode {
  internalId: string; // For React keys
  data: Student;
  highlighted?: boolean;
}

enum Operation {
  NONE = 'Nenhuma',
  INSERT_END = 'Inserção no Final',
  REMOVE_MIDDLE = 'Remoção (Meio)',
  SEARCH = 'Busca por Nome',
  TRANSFER = 'Transferência (Ordenada)'
}

const JAVA_SNIPPETS: Record<Operation, string[]> = {
  [Operation.NONE]: ["// Selecione uma operação para ver o código Java"],
  [Operation.INSERT_END]: [
    "No novo = new No(aluno);",
    "if (prim == null) {",
    "    prim = ult = novo;",
    "} else {",
    "    novo.ant = ult;",
    "    ult.prox = novo;",
    "    ult = novo;",
    "}"
  ],
  [Operation.REMOVE_MIDDLE]: [
    "// Removendo nó B do meio (A <-> B <-> C)",
    "B.ant.prox = B.prox;",
    "B.prox.ant = B.ant;",
    "B.prox = B.ant = null;"
  ],
  [Operation.SEARCH]: [
    "No cursor = prim;",
    "while (cursor != null) {",
    "    if (cursor.aluno.nome.equals(alvo))",
    "        return cursor;",
    "    cursor = cursor.prox;",
    "}"
  ],
  [Operation.TRANSFER]: [
    "// 1. Remover da lista principal",
    "remover(aluno);",
    "// 2. Inserir ordenado na lista Transferidos",
    "No atual = trans.prim;",
    "while (atual != null && atual.id < novo.id)",
    "    atual = atual.prox;",
    "// ... lógica de inserção entre nós"
  ]
};

export default function App() {
  // States
  const [mainList, setMainList] = useState<ListNode[]>([
    { internalId: '1', data: { id: '001', name: 'Ana Silva', address: 'Rua A, 10', phone: '9999-1111' } },
    { internalId: '2', data: { id: '002', name: 'Bruno Costa', address: 'Rua B, 20', phone: '9999-2222' } },
    { internalId: '3', data: { id: '003', name: 'Carla Dias', address: 'Rua C, 30', phone: '9999-3333' } },
  ]);
  
  const [transferList, setTransferList] = useState<ListNode[]>([
    { internalId: 't1', data: { id: '010', name: 'Marcos Rezende', address: 'Av. Brasil, 1', phone: '8888-0000' } }
  ]);

  const [currentOp, setCurrentOp] = useState<Operation>(Operation.NONE);
  const [step, setStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [searchTarget, setSearchTarget] = useState('');
  const [cursorIndex, setCursorIndex] = useState<number | null>(null);

  const [showExit, setShowExit] = useState(false);
  
  // Terminal Interface States
  const [terminalLogs, setTerminalLogs] = useState<{msg: string, type: 'input' | 'output' | 'system'}[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [inputResolver, setInputResolver] = useState<((val: string) => void) | null>(null);
  const [currentInputValue, setCurrentInputValue] = useState('');

  const ask = (prompt: string): Promise<string> => {
    addLog(prompt, "output");
    return new Promise((resolve) => {
        setInputResolver(() => (val: string) => {
            addLog(val, "input");
            resolve(val);
        });
    });
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputResolver && currentInputValue.trim()) {
      const val = currentInputValue;
      setCurrentInputValue('');
      const resolve = inputResolver;
      setInputResolver(null);
      resolve(val);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [terminalLogs]);

  const addLog = (msg: string, type: 'input' | 'output' | 'system' = 'output') => {
    setTerminalLogs(prev => [...prev, { msg, type }]);
  };

  // Operations
  const handleInsert = async () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentOp(Operation.INSERT_END);
    setTerminalLogs([]);
    setStep(0);

    try {
      addLog("Iniciando rotina de inserção...", "system");
      
      const name = await ask("Qual o nome do aluno?");
      const addr = await ask("Informe o endereço:");
      const tel = await ask("Informe o telefone:");
      let matricula = await ask("Informe o número da matrícula:");

      // Check conflict
      let conflict = mainList.find(n => n.data.id === matricula);
      while (conflict) {
          addLog(`CONFLITO: Matrícula ${matricula} já existe (${conflict.data.name}).`, "system");
          const choice = await ask("Deseja substituir este aluno? (S/N)");
          
          if (choice.toUpperCase() === 'S') {
              addLog(`Substituindo aluno na matrícula ${matricula}...`, "system");
              setMainList(prev => prev.filter(n => n.data.id !== matricula));
              break; 
          } else {
              matricula = await ask("Por favor, informe uma matrícula diferente:");
              conflict = mainList.find(n => n.data.id === matricula);
          }
      }

      addLog(`Validando matrícula ${matricula}... OK`, "system");
      addLog("Gerando novo bloco na memória...", "system");
      
      setStep(1);
      const newStudent: ListNode = {
        internalId: Math.random().toString(36).substr(2, 9),
        data: { id: matricula, name: name, address: addr, phone: tel },
        highlighted: true
      };

      await new Promise(r => setTimeout(r, 1000));
      setStep(2);
      await new Promise(r => setTimeout(r, 1000));
      setStep(3);
      setMainList(prev => [...prev, newStudent]);
      addLog("Inserção concluída com sucesso.", "system");

      await new Promise(r => setTimeout(r, 1000));
    } catch (e) {
      addLog("Operação cancelada.", "system");
    } finally {
      setIsAnimating(false);
      setStep(0);
    }
  };

  const handleRemove = async () => {
    if (isAnimating || mainList.length === 0) return;
    setIsAnimating(true);
    setCurrentOp(Operation.REMOVE_MIDDLE);
    setTerminalLogs([]);
    setStep(0);

    try {
      addLog("Iniciando rotina de remoção...", "system");
      const nameToRemove = await ask("Informe o nome completo do aluno para remover:");

      const targetIdx = mainList.findIndex(n => n.data.name.toLowerCase() === nameToRemove.toLowerCase());
      
      if (targetIdx === -1) {
          addLog(`ERRO: Aluno '${nameToRemove}' não encontrado.`, "system");
          await new Promise(r => setTimeout(r, 1000));
          setIsAnimating(false);
          return;
      }

      addLog(`Aluno '${nameToRemove}' localizado no índice ${targetIdx}.`, "system");
      addLog("Reconfigurando ponteiros ant/prox...", "output");

      setStep(1);
      setMainList(prev => prev.map((n, i) => i === targetIdx ? { ...n, highlighted: true } : n));
      
      await new Promise(r => setTimeout(r, 1200));
      setStep(2);
      await new Promise(r => setTimeout(r, 1200));
      setStep(3);
      setMainList(prev => prev.filter((_, i) => i !== targetIdx));
      
      addLog("Espaço de memória liberado.", "system");
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) {
       addLog("Erro na remoção.", "system");
    } finally {
      setIsAnimating(false);
      setStep(0);
    }
  };

  const handleSearch = async () => {
    if (isAnimating || mainList.length === 0) return;
    setIsAnimating(true);
    setCurrentOp(Operation.SEARCH);
    setTerminalLogs([]);
    setStep(0);

    try {
      const target = await ask("Qual nome você deseja pesquisar?");
      setSearchTarget(target);

      for (let i = 0; i < mainList.length; i++) {
         setCursorIndex(i);
         setStep(i + 1);
         addLog(`Comparando: ${mainList[i].data.name} == ${target}?`, "system");
         await new Promise(r => setTimeout(r, 800));
         
         if (mainList[i].data.name.toLowerCase().includes(target.toLowerCase())) {
           addLog("CORRESPONDÊNCIA ENCONTRADA!", "output");
           setMainList(prev => prev.map((n, idx) => idx === i ? { ...n, highlighted: true } : n));
           await new Promise(r => setTimeout(r, 2000));
           break;
         }
      }
    } catch (e) {
      addLog("Busca cancelada.", "system");
    } finally {
      setIsAnimating(false);
      setCursorIndex(null);
      setStep(0);
    }
  };

  const handleTransfer = async () => {
    if (isAnimating || mainList.length === 0) return;
    setIsAnimating(true);
    setCurrentOp(Operation.TRANSFER);
    setTerminalLogs([]);
    setStep(0);

    try {
      addLog("Iniciando transferência...", "system");
      const mat = await ask("Informe a matrícula do aluno a transferir:");

      const targetIdx = mainList.findIndex(n => n.data.id === mat);
      if (targetIdx === -1) {
          addLog("ERRO: Matrícula não encontrada.", "system");
          await new Promise(r => setTimeout(r, 1000));
          setIsAnimating(false);
          return;
      }

      setStep(1);
      const targetNode = mainList[targetIdx];
      setMainList(prev => prev.map((n, i) => i === targetIdx ? { ...n, highlighted: true } : n));

      await new Promise(r => setTimeout(r, 1000));
      setStep(2);
      setMainList(prev => prev.filter((_, i) => i !== targetIdx));
      
      const newTransferList = [...transferList, { ...targetNode, highlighted: true }];
      newTransferList.sort((a, b) => parseInt(a.data.id) - parseInt(b.data.id));
      setTransferList(newTransferList);

      addLog("Aluno movido para a lista de Transferidos.", "system");
      await new Promise(r => setTimeout(r, 1500));
    } catch (e) {
      addLog("Transferência interrompida.", "system");
    } finally {
      setIsAnimating(false);
      setStep(0);
    }
  };

  const handleList = (target: 'main' | 'trans') => {
    const id = target === 'main' ? 'main-list-section' : 'trans-list-section';
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    if (target === 'main') {
      setMainList(prev => prev.map(n => ({...n, highlighted: true})));
      setTimeout(() => setMainList(prev => prev.map(n => ({...n, highlighted: false}))), 1000);
    } else {
      setTransferList(prev => prev.map(n => ({...n, highlighted: true})));
      setTimeout(() => setTransferList(prev => prev.map(n => ({...n, highlighted: false}))), 1000);
    }
  };

  const handleExit = () => {
    setShowExit(true);
    setTimeout(() => {
      reset();
      setShowExit(false);
    }, 2000);
  };

  const reset = () => {
    setMainList([
      { internalId: '1', data: { id: '001', name: 'Ana Silva', address: 'Rua A, 10', phone: '9999-1111' } },
      { internalId: '2', data: { id: '002', name: 'Bruno Costa', address: 'Rua B, 20', phone: '9999-2222' } },
      { internalId: '3', data: { id: '003', name: 'Carla Dias', address: 'Rua C, 30', phone: '9999-3333' } },
    ]);
    setTransferList([
      { internalId: 't1', data: { id: '010', name: 'Marcos Rezende', address: 'Av. Brasil, 1', phone: '8888-0000' } }
    ]);
    setCurrentOp(Operation.NONE);
    setIsAnimating(false);
    setCursorIndex(null);
    setStep(0);
    setSearchTarget('');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col md:flex-row overflow-hidden relative">
      <AnimatePresence>
        {showExit && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-slate-900 flex flex-col items-center justify-center text-white"
          >
            <RotateCcw size={48} className="animate-spin mb-4 text-indigo-400" />
            <h2 className="text-2xl font-bold">Encerrando Sessão...</h2>
            <p className="text-slate-400">Dados reiniciados para o estado original.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left Side: Visualization Area */}
      <div className="flex-1 p-8 flex flex-col overflow-y-auto relative border-r border-slate-200">
        <header className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
                <div className="p-2 bg-indigo-600 rounded-lg text-white">
                  <ArrowRightLeft size={24} />
                </div>
                Gestão Escolar - Lista Duplamente Encadeada
              </h1>
              <p className="text-slate-500 mt-2">Diagrama interativo de alunos com operações em tempo real.</p>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm text-xs font-bold text-slate-400">
              ESTADO: {isAnimating ? 'OPERANDO...' : 'AGUARDANDO'}
            </div>
          </div>
        </header>

        {/* Main List Visualization */}
        <section id="main-list-section" className="mb-12 relative min-h-[300px]">
          <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-500 mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
            Lista de Alunos (Principal)
          </h2>

          <div className="flex flex-wrap items-center gap-8 pl-12 pr-4 relative">
            {/* prim pointer */}
            {mainList.length > 0 && (
              <div className="absolute -left-4 top-1/2 -translate-y-12 flex flex-col items-center">
                <span className="text-xs font-mono font-bold text-indigo-600 mb-1">prim</span>
                <ArrowRight className="text-indigo-600 animate-pulse" />
              </div>
            )}

            <AnimatePresence mode="popLayout">
              {mainList.map((node, index) => (
                <React.Fragment key={node.internalId}>
                  <NodeCard 
                    node={node} 
                    isCursor={cursorIndex === index}
                    highlighted={node.highlighted}
                  />
                  {index < mainList.length - 1 && (
                    <div className="flex flex-col gap-1 items-center justify-center">
                      <ArrowRight size={20} className="text-slate-400" />
                      <ArrowLeft size={20} className="text-slate-400" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </AnimatePresence>

            {/* ult pointer */}
            {mainList.length > 0 && !isAnimating && (
              <div className="flex flex-col items-center ml-2">
                <span className="text-xs font-mono font-bold text-indigo-600 mb-1">ult</span>
                <ArrowLeft className="text-indigo-600 animate-pulse" />
              </div>
            )}

            {mainList.length === 0 && (
              <div className="w-full text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
                 <p className="text-slate-400 font-mono italic">Lista Vazia (null)</p>
              </div>
            )}
          </div>
        </section>

        {/* Transfer List Visualization */}
        <section id="trans-list-section" className="mb-8 relative min-h-[250px]">
           <h2 className="text-sm font-bold uppercase tracking-widest text-emerald-500 mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            Alunos Transferidos (Ordenada)
          </h2>
          
          <div className="flex flex-wrap items-center gap-8 pl-12 pr-4">
            <AnimatePresence mode="popLayout">
              {transferList.map((node, index) => (
                <React.Fragment key={node.internalId}>
                  <NodeCard node={node} isTransfer highlighted={node.highlighted} />
                  {index < transferList.length - 1 && (
                    <div className="flex flex-col gap-1 items-center justify-center">
                      <ArrowRight size={20} className="text-emerald-300" />
                      <ArrowLeft size={20} className="text-emerald-300" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* Controls Overlay */}
        <div className="mt-auto grid grid-cols-2 lg:grid-cols-4 gap-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-xl shadow-slate-200/50">
          <ControlButton 
            icon={<span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">1</span>} 
            label="Inserir Aluno" 
            onClick={handleInsert} 
            disabled={isAnimating}
            color="bg-indigo-600"
          />
          <ControlButton 
            icon={<span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">2</span>} 
            label="Remover Aluno" 
            onClick={handleRemove} 
            disabled={isAnimating || mainList.length === 0}
            color="bg-rose-600"
          />
          <ControlButton 
            icon={<span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">3</span>} 
            label="Transferir Aluno" 
            onClick={handleTransfer} 
            disabled={isAnimating || mainList.length === 0}
            color="bg-emerald-600"
          />
          <ControlButton 
            icon={<span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">4</span>} 
            label="Buscar por Nome" 
            onClick={handleSearch} 
            disabled={isAnimating || mainList.length === 0}
            color="bg-amber-500"
          />
          <ControlButton 
            icon={<span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">5</span>} 
            label="Listar" 
            onClick={() => handleList('main')} 
            disabled={isAnimating}
            color="bg-slate-700"
          />
          <ControlButton 
            icon={<span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">6</span>} 
            label="Alunos Transferidos" 
            onClick={() => handleList('trans')} 
            disabled={isAnimating}
            color="bg-slate-700"
          />
          <button 
            onClick={handleExit}
            className="flex items-center justify-center gap-3 px-5 py-3 bg-slate-100 hover:bg-slate-200 rounded-2xl text-slate-600 font-bold transition-all border border-slate-200"
          >
            <span className="w-6 h-6 rounded-full bg-slate-300 flex items-center justify-center text-xs text-slate-600">7</span>
            Sair
          </button>
          
          <button 
            onClick={reset}
            className="flex items-center justify-center gap-2 px-5 py-3 hover:bg-slate-100 rounded-2xl text-slate-400 font-bold transition-all"
          >
             Resetar DB
          </button>
        </div>
      </div>

      {/* Right Side: Compiler / Step Area */}
      <div className="w-full md:w-[400px] bg-slate-900 flex flex-col shadow-2xl">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Code size={20} className="text-indigo-400" />
            <h3 className="font-mono font-bold tracking-tight">Java Compiler View</h3>
          </div>
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
          </div>
        </div>

        <div className="flex-1 p-6 overflow-y-auto font-mono text-sm border-b border-white/5">
          <div className="flex flex-col gap-4">
            <div className="space-y-1">
              <p className="text-slate-500 italic mb-2">// Executando: {currentOp}</p>
              {JAVA_SNIPPETS[currentOp].map((line, idx) => (
                <div 
                  key={idx} 
                  className={`pl-4 py-0.5 border-l-2 transition-all ${
                    (currentOp === Operation.INSERT_END && step === idx + 1) ||
                    (currentOp === Operation.REMOVE_MIDDLE && step === idx + 1) ||
                    (currentOp === Operation.SEARCH && line.includes('cursor =')) ||
                    (currentOp === Operation.TRANSFER && step === idx + 1)
                      ? 'border-indigo-400 bg-indigo-500/10 text-indigo-300' 
                      : 'border-transparent text-slate-400'
                  }`}
                >
                  {line}
                </div>
              ))}
            </div>

            {currentOp === Operation.SEARCH && searchTarget && (
              <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-200">
                <p className="font-bold flex items-center gap-2">
                  <Search size={14} /> Buscando por:
                </p>
                <p className="mt-1 text-lg">"{searchTarget}"</p>
              </div>
            )}

            {isAnimating && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 flex items-center gap-3 text-indigo-400"
              >
                <Play size={16} className="animate-pulse" />
                <span className="italic">Processando instrução...</span>
              </motion.div>
            )}
          </div>
        </div>

      {/* System Terminal Section */}
        <div className="h-64 bg-slate-950 p-4 font-mono text-xs flex flex-col border-t border-white/10">
          <div className="flex items-center justify-between mb-2 text-slate-500 font-bold uppercase tracking-widest text-[9px]">
            <span>System Terminal & Input</span>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-emerald-500/80">O ONLINE</span>
            </div>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-1 mb-2 custom-scrollbar pr-2">
            {terminalLogs.length === 0 && (
              <p className="text-slate-700 italic">Aguardando comando do sistema estrutura_dados_java...</p>
            )}
            {terminalLogs.map((log, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                key={i} 
                className="flex gap-2"
              >
                <span className={`shrink-0 font-bold ${
                  log.type === 'input' ? 'text-indigo-400' : 
                  log.type === 'system' ? 'text-slate-600' : 'text-emerald-400'
                }`}>
                  {log.type === 'input' ? '>>' : log.type === 'system' ? '#' : '$'}
                </span>
                <span className={
                  log.type === 'input' ? 'text-white font-bold' : 
                  log.type === 'system' ? 'text-slate-500 italic' : 'text-slate-300'
                }>
                  {log.msg}
                </span>
              </motion.div>
            ))}
          </div>

          {inputResolver && (
            <motion.form 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleTerminalSubmit} 
              className="flex items-center gap-3 bg-slate-900 border border-indigo-500/30 p-2 rounded-lg"
            >
              <span className="text-indigo-400 font-bold uppercase text-[9px] whitespace-nowrap px-2 py-1 bg-indigo-500/10 rounded">Input Requerido</span>
              <input
                autoFocus
                type="text"
                className="flex-1 bg-transparent border-none outline-none text-white font-bold placeholder:text-slate-700"
                value={currentInputValue}
                onChange={(e) => setCurrentInputValue(e.target.value)}
                placeholder="Digite a informação e pressione Enter..."
              />
              <button 
                type="submit" 
                className="p-1 px-2 hover:bg-indigo-600 rounded text-indigo-200 transition-colors"
                title="Pressione Enter para confirmar"
              >
                <Play size={10} />
              </button>
            </motion.form>
          )}
        </div>

        <div className="p-6 bg-slate-950 border-t border-white/5 space-y-4">
          <div className="flex justify-between items-center text-xs text-slate-500 uppercase font-bold tracking-widest">
            <span>Variáveis Ativas</span>
            <span className="px-2 py-0.5 bg-slate-800 rounded">Runtime</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <VariableStat label="primNode" value={mainList[0]?.data.id || 'null'} />
            <VariableStat label="ultNode" value={mainList[mainList.length-1]?.data.id || 'null'} />
            <VariableStat label="listCount" value={mainList.length.toString()} />
            <VariableStat label="transCount" value={transferList.length.toString()} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Sub-components
function NodeCard({ node, highlighted, isTransfer, isCursor }: { 
  node: ListNode; 
  highlighted?: boolean; 
  isTransfer?: boolean;
  isCursor?: boolean;
}) {
  return (
    <motion.div
      layout
      initial={{ scale: 0, opacity: 0, y: isTransfer ? 20 : -20 }}
      animate={{ 
        scale: 1, 
        opacity: 1, 
        y: 0,
        borderColor: highlighted ? (isTransfer ? '#10b981' : '#6366f1') : (isTransfer ? '#34d399' : '#e2e8f0'),
        boxShadow: highlighted ? `0 0 20px ${isTransfer ? 'rgba(16,185,129,0.3)' : 'rgba(99,102,241,0.3)'}` : '0 10px 15px -3px rgba(0,0,0,0.05)'
      }}
      exit={{ scale: 0, opacity: 0, y: isTransfer ? -20 : 20 }}
      transition={{ type: 'spring', damping: 15 }}
      className={`relative w-48 bg-white border-2 rounded-xl p-4 flex flex-col gap-3 transition-colors duration-500`}
    >
      {isCursor && (
        <motion.div 
          layoutId="search-cursor"
          className="absolute -top-10 left-1/2 -translate-x-1/2 flex flex-col items-center"
        >
          <ChevronRight className="rotate-90 text-amber-500 fill-amber-500" />
          <span className="text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full uppercase">Cursor</span>
        </motion.div>
      )}

      {/* Node Structure Labels */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
        <span className="text-[10px] font-mono font-bold text-slate-300 uppercase">ant</span>
        <div className={`w-8 h-4 rounded ${isTransfer ? 'bg-emerald-50' : 'bg-indigo-50'} flex items-center justify-center`}>
            <span className={`text-[10px] font-bold ${isTransfer ? 'text-emerald-400' : 'text-indigo-400'}`}>0x...</span>
        </div>
        <span className="text-[10px] font-mono font-bold text-slate-300 uppercase">prox</span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Hash size={12} className="text-slate-400" />
          <span className="text-xs font-mono font-bold text-slate-600">{node.data.id}</span>
        </div>
        <div className="flex items-center gap-2">
          <User size={12} className="text-indigo-400" />
          <span className="text-sm font-bold text-slate-800 leading-none">{node.data.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin size={12} className="text-slate-400" />
          <span className="text-[11px] text-slate-500 truncate">{node.data.address}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone size={12} className="text-slate-400" />
          <span className="text-[11px] text-slate-500">{node.data.phone}</span>
        </div>
      </div>
    </motion.div>
  );
}

function ControlButton({ icon, label, onClick, disabled, color }: { 
  icon: React.ReactNode; 
  label: string; 
  onClick: () => void; 
  disabled: boolean;
  color: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`group flex items-center gap-2 px-5 py-3 rounded-2xl text-white font-bold transition-all
        ${disabled ? 'bg-slate-300 cursor-not-allowed' : `${color} hover:scale-105 active:scale-95 shadow-lg shadow-black/10`}
      `}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function VariableStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-900 border border-white/5 p-2 rounded-lg">
      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">{label}</p>
      <p className={`text-xs font-mono mt-0.5 ${value === 'null' ? 'text-rose-400 italic' : 'text-emerald-400'}`}>
        {value}
      </p>
    </div>
  );
}
