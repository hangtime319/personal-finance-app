import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTransactions } from '../hooks/useTransactions';
const COLOR_PALETTE = ['#4ade80', '#38bdf8', '#a855f7', '#fb7185', '#fbbf24'];

export default function ManageCategories() {
  const navigate = useNavigate();
  const { categories, addCategory, updateCategory, deleteCategory } = useTransactions();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState(COLOR_PALETTE[0]);
  
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [editingCategoryColor, setEditingCategoryColor] = useState('');
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await addCategory({ 
        name: newCategoryName, 
        icon: 'label', 
        color: newCategoryColor 
      });
      setNewCategoryName('');
    } catch (error) {
      console.error(error);
      alert('Erro ao adicionar categoria.');
    }
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteCategory(categoryToDelete);
    } catch (error) {
      console.error(error);
      alert('Não é possível excluir uma categoria que já possui lançamentos vinculados.');
    } finally {
      setCategoryToDelete(null);
    }
  };

  const startEditing = (cat) => {
    setEditingCategoryId(cat.id);
    setEditingCategoryName(cat.name);
    setEditingCategoryColor(cat.color || COLOR_PALETTE[0]);
  };

  const handleSaveEdit = async (id) => {
    if (!editingCategoryName.trim()) return;
    try {
      await updateCategory(id, { name: editingCategoryName, color: editingCategoryColor });
      setEditingCategoryId(null);
      setEditingCategoryName('');
      setEditingCategoryColor('');
    } catch (error) {
      console.error(error);
      alert('Erro ao atualizar categoria.');
    }
  };

  const cancelEditing = () => {
    setEditingCategoryId(null);
    setEditingCategoryName('');
    setEditingCategoryColor('');
  };

  return (
    <div className="bg-background text-on-background antialiased min-h-screen flex justify-center selection:bg-primary-container selection:text-on-primary-container">
      <div className="w-full max-w-lg bg-white dark:bg-slate-800 min-h-screen flex flex-col relative overflow-hidden shadow-2xl">
        {/* Ambient Gradient Background Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 dark:bg-primary-container/10 rounded-full blur-3xl pointer-events-none -z-10"></div>
        <div className="absolute bottom-20 right-0 w-80 h-80 bg-rose-500/10 dark:bg-secondary-container/10 rounded-full blur-3xl pointer-events-none -z-10"></div>
        
        {/* TopAppBar */}
        <header className="fixed top-0 left-0 w-full z-40 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-slate-700 max-w-lg mx-auto left-1/2 -translate-x-1/2">
          <div className="flex items-center justify-between px-4 h-16">
            <div className="w-11 flex items-center justify-start">
              <button onClick={() => navigate('/')} aria-label="Voltar" className="w-11 h-11 flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors active:scale-95" type="button">
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
            </div>
            
            <div className="flex flex-col items-center justify-center flex-1 text-center">
              <h1 className="text-headline-sm font-headline-sm text-slate-800 dark:text-white font-bold tracking-tight">Categorias</h1>
              <div className="flex items-center justify-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-primary animate-pulse"></span>
                <span className="text-label-sm font-label-sm text-slate-500 dark:text-slate-400">{categories?.length || 0} categorias ativas</span>
              </div>
            </div>
            
            <div className="w-11 flex items-center justify-end"></div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto pt-20 pb-28 px-4 no-scrollbar">
          {/* Quick Add Section */}
          <section className="mt-2 mb-6 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-200 dark:border-slate-700 shadow-md relative overflow-hidden group">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-label-md font-label-md text-slate-800 dark:text-gray-200 flex items-center gap-1.5 font-semibold">
                <span className="material-symbols-outlined text-emerald-600 dark:text-primary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>add_circle</span>
                Criar Nova Categoria
              </span>
              <span className="text-label-sm font-label-sm text-slate-400">Atalho Rápido</span>
            </div>
            
            <form className="flex items-center gap-2" onSubmit={handleAddCategory}>
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <span className="material-symbols-outlined text-lg">label</span>
                </div>
                <input 
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full h-13 pl-10 pr-3 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-transparent text-slate-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-body-md font-body-md rounded-xl focus:border-emerald-500 dark:focus:border-primary focus:ring-1 focus:ring-emerald-500 dark:focus:ring-primary focus:outline-none transition-all" 
                  placeholder="Nome da nova categoria..." 
                  type="text" 
                />
              </div>
              <button aria-label="Adicionar Categoria" className="w-13 h-13 min-w-[52px] min-h-[52px] bg-emerald-600 dark:bg-primary text-white rounded-xl flex items-center justify-center font-label-md font-bold shadow-sm hover:brightness-105 active:scale-95 transition-all cursor-pointer" type="submit">
                <span className="material-symbols-outlined font-bold text-2xl">add</span>
              </button>
            </form>
            
            <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-gray-200 dark:border-slate-700/50 overflow-x-auto no-scrollbar">
              <span className="text-label-sm font-label-sm text-slate-400 shrink-0">Paleta sugerida:</span>
              <div className="flex items-center gap-1.5">
                {COLOR_PALETTE.map((color) => (
                  <button 
                    key={color}
                    onClick={() => setNewCategoryColor(color)}
                    style={{ backgroundColor: color }}
                    className={`w-5 h-5 rounded-full ring-2 transition-all cursor-pointer ${newCategoryColor === color ? 'ring-slate-800 dark:ring-white scale-110' : 'ring-transparent hover:ring-slate-400 dark:hover:ring-white/50'}`} 
                    type="button"
                  ></button>
                ))}
              </div>
            </div>
          </section>

          {/* Categories List */}
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-label-md font-label-md text-slate-800 dark:text-gray-200 font-semibold uppercase tracking-wider">Categorias Cadastradas</h2>
            <span className="text-body-sm font-body-sm text-slate-400">Toque para gerenciar</span>
          </div>
          
          <div className="flex flex-col gap-2.5">
            {categories?.map((cat) => {
              const isEditing = editingCategoryId === cat.id;

              if (isEditing) {
                return (
                  <article key={cat.id} className="bg-white dark:bg-slate-800 rounded-2xl p-3 border-2 border-emerald-500 dark:border-primary shadow-lg ring-4 ring-emerald-500/10 dark:ring-primary/10 relative">
                    <div className="flex items-center justify-between gap-2 min-h-[44px]">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${editingCategoryColor || '#64748b'}20`, color: editingCategoryColor || '#64748b', border: `1px solid ${editingCategoryColor || '#64748b'}30` }}>
                        <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>{cat.icon || 'label'}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="sr-only" htmlFor={`edit-category-${cat.id}`}>Editar Nome da Categoria</label>
                        <input 
                          id={`edit-category-${cat.id}`}
                          autoFocus 
                          className="w-full h-11 px-3 bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-transparent text-slate-900 dark:text-white text-body-lg font-headline-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:focus:ring-primary/40 font-semibold transition-all" 
                          type="text" 
                          value={editingCategoryName}
                          onChange={(e) => setEditingCategoryName(e.target.value)}
                        />
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => handleSaveEdit(cat.id)} aria-label="Salvar alteração" className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/30 flex items-center justify-center transition-all active:scale-90 border border-emerald-500/30 cursor-pointer" type="button">
                          <span className="material-symbols-outlined text-2xl font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        </button>
                        <button onClick={cancelEditing} aria-label="Cancelar edição" className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-rose-500/20 text-rose-500 hover:bg-rose-500/30 flex items-center justify-center transition-all active:scale-90 border border-rose-500/30 cursor-pointer" type="button">
                          <span className="material-symbols-outlined text-2xl font-bold">close</span>
                        </button>
                      </div>
                    </div>
                    
                    <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar pl-14">
                      {COLOR_PALETTE.map((color) => (
                        <button 
                          key={color}
                          onClick={() => setEditingCategoryColor(color)}
                          style={{ backgroundColor: color }}
                          className={`w-6 h-6 rounded-full ring-2 transition-all cursor-pointer ${editingCategoryColor === color ? 'ring-slate-800 dark:ring-white scale-110' : 'ring-transparent hover:ring-slate-400 dark:hover:ring-white/50'}`} 
                          type="button"
                        ></button>
                      ))}
                    </div>

                    <div className="mt-2 pl-14 flex items-center gap-1.5 text-label-sm font-label-sm text-emerald-600 dark:text-primary">
                      <span className="material-symbols-outlined text-xs">info</span>
                      <span>Editando categoria no momento</span>
                    </div>
                  </article>
                );
              }

              return (
                <article key={cat.id} className="bg-white dark:bg-slate-800 rounded-2xl p-3.5 border border-gray-200 dark:border-slate-700/50 flex items-center justify-between shadow-sm transition-all hover:border-gray-300 dark:hover:border-slate-600">
                  <div className="flex items-center gap-3 min-h-[44px]">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${cat.color || '#64748b'}15`, color: cat.color || '#64748b', border: `1px solid ${cat.color || '#64748b'}25` }}>
                      <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>{cat.icon || 'label'}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-body-lg font-headline-sm text-slate-800 dark:text-white leading-tight font-semibold">{cat.name}</span>
                      <span className="text-body-sm font-body-sm text-slate-500 dark:text-slate-400">Personalizada</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => startEditing(cat)} aria-label={`Editar ${cat.name}`} className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors active:scale-95 cursor-pointer" type="button">
                      <span className="material-symbols-outlined text-xl">edit</span>
                    </button>
                    <button onClick={() => setCategoryToDelete(cat.id)} aria-label={`Excluir ${cat.name}`} className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors active:scale-95 cursor-pointer" type="button">
                      <span className="material-symbols-outlined text-xl">delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-8 mb-4 text-center">
            <p className="text-body-sm font-body-sm text-slate-400">
              As categorias organizam relatórios e limites mensais.
            </p>
          </div>
        </main>

        {/* Bottom Nav */}
        <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 pb-safe max-w-lg mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg border-t border-gray-200 dark:border-slate-800">
          <Link to="/" className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 px-3 py-1.5 transition-all hover:text-emerald-500 dark:hover:text-primary active:scale-95">
            <span className="material-symbols-outlined text-2xl">dashboard</span>
            <span className="text-label-sm font-label-sm mt-0.5">Início</span>
          </Link>
          <Link to="/extrato" className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 px-3 py-1.5 transition-all hover:text-emerald-500 dark:hover:text-primary active:scale-95">
            <span className="material-symbols-outlined text-2xl">receipt_long</span>
            <span className="text-label-sm font-label-sm mt-0.5">Extrato</span>
          </Link>
          <Link to="/relatorios" className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 px-3 py-1.5 transition-all hover:text-emerald-500 dark:hover:text-primary active:scale-95">
            <span className="material-symbols-outlined text-2xl">pie_chart</span>
            <span className="text-label-sm font-label-sm mt-0.5">Relatórios</span>
          </Link>
          <Link to="/perfil" className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 px-3 py-1.5 transition-all hover:text-emerald-500 dark:hover:text-primary active:scale-95">
            <span className="material-symbols-outlined text-2xl">person</span>
            <span className="text-label-sm font-label-sm mt-0.5">Perfil</span>
          </Link>
        </nav>

        {/* Delete Confirmation Modal */}
        {categoryToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-gray-200 dark:border-slate-700 flex flex-col items-center text-center animate-in fade-in zoom-in duration-200">
              <div className="w-14 h-14 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center mb-4 border border-rose-500/30">
                <span className="material-symbols-outlined text-3xl">delete</span>
              </div>
              <h3 className="text-headline-sm font-bold text-slate-800 dark:text-white mb-2">Excluir Categoria</h3>
              <p className="text-body-md text-slate-600 dark:text-slate-300 mb-6">
                Tem certeza que deseja excluir esta categoria? Esta ação não poderá ser desfeita.
              </p>
              <div className="flex w-full gap-3">
                <button 
                  onClick={() => setCategoryToDelete(null)}
                  className="flex-1 h-12 rounded-xl bg-gray-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-600 font-label-lg font-semibold transition-colors active:scale-95 cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 h-12 rounded-xl bg-rose-600 text-white hover:brightness-110 font-label-lg font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
