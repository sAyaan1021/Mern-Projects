import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export interface State {
  state: string;
  total_districts?: number;
  districts?: string[];
}

export interface StatesResponse {
  total_states: number;
  states: State[];
}

export interface SimpleStatesResponse {
  total_states: number;
  states: string[];
}

export function useStates() {
  const [states, setStates] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStates = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data: SimpleStatesResponse = await apiService.getStatesSimple();
        setStates(data.states);
      } catch (err: any) {
        setError(err.message || 'Failed to load states');
        console.error('States API error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStates();
  }, []);

  return { states, isLoading, error };
}

export function useStateDistricts(stateName: string) {
  const [districts, setDistricts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!stateName) {
      setDistricts([]);
      setIsLoading(false);
      return;
    }

    const fetchDistricts = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await apiService.getStateDistricts(stateName);
        setDistricts(data.districts || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load districts');
        console.error('Districts API error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDistricts();
  }, [stateName]);

  return { districts, isLoading, error };
}

export function useStatesWithDistricts() {
  const [states, setStates] = useState<State[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStates = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data: StatesResponse = await apiService.getStates();
        setStates(data.states);
      } catch (err: any) {
        setError(err.message || 'Failed to load states');
        console.error('States API error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStates();
  }, []);

  return { states, isLoading, error };
}

export function useStatesSimple() {
  const [states, setStates] = useState<{ name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStates = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data: SimpleStatesResponse = await apiService.getStatesSimple();
        setStates(data.states.map(name => ({ name })));
      } catch (err: any) {
        setError(err.message || 'Failed to load states');
        console.error('States API error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStates();
  }, []);

  return { states, isLoading, error };
}

