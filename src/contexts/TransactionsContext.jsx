import React, { createContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../hooks/useAuth';

// Trava Global no Escopo do Módulo (Module Scope) para evitar race conditions entre múltiplos componentes/chamadas
let isInjectingGlobal = false;

/**
 * Contexto Central de Transações e Categorias do Aplicativo 'Bolso'
 */
export const TransactionsContext = createContext(null);

export const TransactionsProvider = ({ children }) => {
  const { user } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Mês e ano ativos para visualização no extrato/dashboard (padrão: mês atual)
  const [currentDateFilter, setCurrentDateFilter] = useState(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(), // 0-indexed
    };
  });

  /**
   * Helper para resetar ou registrar estados de erro
   */
  const clearError = useCallback(() => {
    setHasError(false);
    setErrorMessage(null);
  }, []);

  const reportError = useCallback((error) => {
    console.error('[TransactionsContext Error]:', error);
    setHasError(true);
    setErrorMessage(error?.message || 'Ocorreu um erro na operação.');
  }, []);

  /**
   * Limpa integralmente todos os dados do estado local (usado no Logout)
   */
  const clearAllData = useCallback(() => {
    isInjectingGlobal = false;
    setTransactions([]);
    setCategories([]);
    setIsLoading(false);
    setHasError(false);
    setErrorMessage(null);
  }, []);

  /**
   * 1. BUSCAR CATEGORIAS (fetchCategories)
   * Filtra estritamente pelo user_id autenticado.
   */
  const fetchCategories = useCallback(async (explicitUserId) => {
    const targetUserId = explicitUserId || user?.id;
    if (!targetUserId) {
      setCategories([]);
      return [];
    }
    try {
      clearError();
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', targetUserId)
        .order('name', { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        // Se já tem categorias, exibe na tela
        setCategories(data);
        return data;
      } else if (!isInjectingGlobal) {
        // Se não tem, vamos criar e exibir na mesma requisição
        isInjectingGlobal = true;

        const defaultCategories = [
          { name: 'Alimentação', type: 'expense', user_id: targetUserId },
          { name: 'Farmácia', type: 'expense', user_id: targetUserId },
          { name: 'Conta fixa', type: 'expense', user_id: targetUserId },
          { name: 'Gasto Extra', type: 'expense', user_id: targetUserId },
          { name: 'Transporte', type: 'expense', user_id: targetUserId },
        ];

        // O .select() no final é crucial: ele retorna as categorias já com os IDs gerados pelo banco
        const { data: insertedData, error: insertError } = await supabase
          .from('categories')
          .insert(defaultCategories)
          .select();

        if (insertError) throw insertError;

        if (insertedData) {
          setCategories(insertedData); // Atualiza a tela na hora!
          return insertedData;
        }
      }
      return [];
    } catch (error) {
      console.error('Erro ao buscar/injetar categorias:', error);
      reportError(error);
      throw error;
    } finally {
      isInjectingGlobal = false;
    }
  }, [user?.id, clearError, reportError]);

  /**
   * 2. BUSCAR TRANSAÇÕES DO MÊS (fetchTransactions)
   * Filtra estritamente pelo user_id autenticado.
   */
  const fetchTransactions = useCallback(async (filters = {}, explicitUserId) => {
    const targetUserId = explicitUserId || (typeof filters === 'string' ? filters : user?.id);
    const filterObj = typeof filters === 'object' && filters !== null ? filters : {};

    if (!targetUserId) {
      setTransactions([]);
      return [];
    }
    try {
      setIsLoading(true);
      clearError();

      const year = filterObj.year ?? currentDateFilter.year;
      const month = filterObj.month ?? currentDateFilter.month;

      const startDate = new Date(year, month, 1).toISOString().split('T')[0];
      const endDate = new Date(year, month + 1, 0).toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('transactions')
        .select(`
          *,
          category:categories (
            id,
            name,
            icon,
            color
          )
        `)
        .eq('user_id', targetUserId)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;

      setTransactions(data || []);
      return data || [];
    } catch (error) {
      reportError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, currentDateFilter, clearError, reportError]);

  /**
   * BUSCA TRANSAÇÕES POR DATA E PERÍODO (getTransactionsByDate)
   * Filtra estritamente pelo user_id autenticado.
   */
  const getTransactionsByDate = useCallback(async (dateInput, period = 'monthly') => {
    if (!user?.id) return [];
    try {
      const d = dateInput ? new Date(dateInput) : new Date();
      const year = d.getFullYear();
      let startDate, endDate;

      if (period === 'annual') {
        startDate = `${year}-01-01`;
        endDate = `${year}-12-31`;
      } else {
        const month = d.getMonth();
        startDate = new Date(year, month, 1).toISOString().split('T')[0];
        endDate = new Date(year, month + 1, 0).toISOString().split('T')[0];
      }

      const { data, error } = await supabase
        .from('transactions')
        .select(`
          *,
          category:categories (
            id,
            name,
            icon,
            color
          )
        `)
        .eq('user_id', user.id)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('[getTransactionsByDate Error]:', error);
      throw error;
    }
  }, [user?.id]);

  /**
   * VALIDAÇÃO PRE-FLIGHT DE CATEGORIA
   */
  const validateCategoryIdPreflight = useCallback((categoryId) => {
    if (!categoryId) {
      throw new Error('O campo "category_id" é obrigatório para registrar uma transação.');
    }

    const exists = categories.some((cat) => cat.id === categoryId);
    if (!exists) {
      throw new Error(
        `Categoria inválida (ID: ${categoryId}). O category_id informado não existe na lista de categorias cadastradas.`
      );
    }
  }, [categories]);

  /**
   * 3. ADICIONAR TRANSAÇÃO (addTransaction)
   * Passo 2: Vinculação Obrigatória de user_id ({ ...transactionData, user_id: user.id })
   */
  const addTransaction = useCallback(async (transactionData) => {
    if (!user?.id) return Promise.reject(new Error('Usuário não autenticado.'));
    try {
      clearError();
      validateCategoryIdPreflight(transactionData?.category_id);

      const payload = {
        ...transactionData,
        user_id: user.id,
      };

      const { data, error } = await supabase
        .from('transactions')
        .insert([payload])
        .select(`
          *,
          category:categories (
            id,
            name,
            icon,
            color
          )
        `)
        .single();

      if (error) throw error;

      setTransactions((prev) => [data, ...prev]);
      return data;
    } catch (error) {
      reportError(error);
      return Promise.reject(error);
    }
  }, [user?.id, validateCategoryIdPreflight, clearError, reportError]);

  /**
   * 4. ATUALIZAR TRANSAÇÃO (updateTransaction)
   * Garante isolamento por ID da transação e user_id.
   */
  const updateTransaction = useCallback(async (id, updatedFields) => {
    if (!user?.id) return Promise.reject(new Error('Usuário não autenticado.'));
    try {
      clearError();

      if (!id) {
        throw new Error('O ID da transação é obrigatório para atualização.');
      }

      if (updatedFields.category_id !== undefined) {
        validateCategoryIdPreflight(updatedFields.category_id);
      }

      const { data, error } = await supabase
        .from('transactions')
        .update(updatedFields)
        .eq('id', id)
        .eq('user_id', user.id)
        .select(`
          *,
          category:categories (
            id,
            name,
            icon,
            color
          )
        `)
        .single();

      if (error) throw error;

      setTransactions((prev) => prev.map((tx) => (tx.id === id ? data : tx)));
      return data;
    } catch (error) {
      reportError(error);
      return Promise.reject(error);
    }
  }, [user?.id, validateCategoryIdPreflight, clearError, reportError]);

  /**
   * 5. EXCLUIR TRANSAÇÃO (deleteTransaction)
   * Filtra por id e user_id.
   */
  const deleteTransaction = useCallback(async (id) => {
    if (!user?.id) return Promise.reject(new Error('Usuário não autenticado.'));
    try {
      clearError();

      if (!id) {
        throw new Error('O ID da transação é obrigatório para exclusão.');
      }

      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      return true;
    } catch (error) {
      reportError(error);
      return Promise.reject(error);
    }
  }, [user?.id, clearError, reportError]);

  /**
   * 6. ADICIONAR CATEGORIA (addCategory)
   * Passo 2: Vinculação Obrigatória de user_id ({ ...categoryData, user_id: user.id })
   */
  const addCategory = useCallback(async (categoryData) => {
    if (!user?.id) return Promise.reject(new Error('Usuário não autenticado.'));
    try {
      clearError();

      if (!categoryData?.name || !categoryData.name.trim()) {
        throw new Error('O nome da categoria é obrigatório.');
      }

      const payload = {
        ...categoryData,
        name: categoryData.name.trim(),
        icon: categoryData.icon || 'category',
        color: categoryData.color || '#10b981',
        user_id: user.id,
      };

      const { data, error } = await supabase
        .from('categories')
        .insert([payload])
        .select()
        .single();

      if (error) throw error;

      setCategories((prev) => [...prev, data]);
      return data;
    } catch (error) {
      reportError(error);
      return Promise.reject(error);
    }
  }, [user?.id, clearError, reportError]);

  /**
   * 7. ATUALIZAR CATEGORIA (updateCategory)
   * Filtra por id e user_id.
   */
  const updateCategory = useCallback(async (id, updatedFields) => {
    if (!user?.id) return Promise.reject(new Error('Usuário não autenticado.'));
    try {
      clearError();

      if (!id) throw new Error('ID da categoria é obrigatório.');

      const { data, error } = await supabase
        .from('categories')
        .update(updatedFields)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;

      setCategories((prev) => prev.map((cat) => (cat.id === id ? data : cat)));
      setTransactions((prev) =>
        prev.map((tx) => (tx.category_id === id ? { ...tx, category: data } : tx))
      );

      return data;
    } catch (error) {
      reportError(error);
      return Promise.reject(error);
    }
  }, [user?.id, clearError, reportError]);

  /**
   * 8. EXCLUIR CATEGORIA (deleteCategory)
   * Filtra por id e user_id.
   */
  const deleteCategory = useCallback(async (id) => {
    if (!user?.id) return Promise.reject(new Error('Usuário não autenticado.'));
    try {
      clearError();

      if (!id) throw new Error('ID da categoria é obrigatório.');

      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        if (error.code === '23503') {
          throw new Error('Não é possível excluir uma categoria que possui transações vinculadas.');
        }
        throw error;
      }

      setCategories((prev) => prev.filter((cat) => cat.id !== id));
      return true;
    } catch (error) {
      reportError(error);
      return Promise.reject(error);
    }
  }, [user?.id, clearError, reportError]);

  /**
   * Passo 3: Listener onAuthStateChange do Supabase
   * SIGNED_OUT: limpa dados imediatamente
   * SIGNED_IN: dispare fetchTransactions e fetchCategories com novo user.id
   */
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        clearAllData();
      } else if (event === 'SIGNED_IN' && session?.user?.id) {
        await fetchCategories(session.user.id);
        await fetchTransactions({}, session.user.id);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [clearAllData, fetchCategories, fetchTransactions]);

  /**
   * Efeito reativo escutando a mudança de user:
   * Carrega dados se autenticado, limpa completamente se desautenticado.
   */
  useEffect(() => {
    if (!user?.id) {
      clearAllData();
      return;
    }

    let isMounted = true;

    const initializeData = async () => {
      try {
        setIsLoading(true);
        await fetchCategories(user.id);
        if (isMounted) {
          await fetchTransactions({}, user.id);
        }
      } catch (err) {
        console.error('[TransactionsProvider] Falha na carga inicial:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeData();

    return () => {
      isMounted = false;
    };
  }, [user?.id, fetchCategories, fetchTransactions, clearAllData]);

  const value = {
    // Estados
    transactions,
    categories,
    isLoading,
    hasError,
    errorMessage,
    currentDateFilter,
    setCurrentDateFilter,

    // CRUD Transações
    fetchTransactions,
    getTransactionsByDate,
    addTransaction,
    updateTransaction,
    deleteTransaction,

    // CRUD Categorias
    fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory,

    // Utilitários
    clearError,
    clearAllData,
  };

  return (
    <TransactionsContext.Provider value={value}>
      {children}
    </TransactionsContext.Provider>
  );
};
