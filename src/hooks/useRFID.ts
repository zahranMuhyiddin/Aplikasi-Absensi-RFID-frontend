import { useState, useEffect, useCallback } from 'react';
import { rfidService, RFIDAssignPayload } from '../services/rfidService';
import { monitoringService } from '../services/monitoringService';
import { RFIDCard, ReaderDevice } from '../types';

export const useRFID = () => {
  const [cards, setCards] = useState<RFIDCard[]>([]);
  const [readers, setReaders] = useState<ReaderDevice[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalData: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const fetchCards = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await rfidService.getCards({
        page,
        limit: 15,
        search: search || undefined,
        status: status || undefined,
      });
      if (res.success) {
        setCards(res.data);
        if (res.pagination) {
          setPagination({
            page: res.pagination.page,
            totalPages: res.pagination.totalPages,
            totalData: res.pagination.totalData,
          });
        }
      } else {
        setError(res.message || 'Gagal memuat kartu RFID.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Gagal menyinkronkan data kartu RFID.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  const fetchReaders = useCallback(async () => {
    try {
      const res = await monitoringService.getReaders();
      if (res.success) {
        setReaders(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch readers in RFID hook:', err);
    }
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  useEffect(() => {
    fetchReaders();
  }, [fetchReaders]);

  const registerCard = async (data: { uid: string; status?: string }) => {
    const res = await rfidService.createCard(data);
    if (res.success) {
      await fetchCards();
    }
    return res;
  };

  const updateCard = async (id: number | string, data: Partial<RFIDCard>) => {
    const res = await rfidService.updateCard(id, data);
    if (res.success) {
      await fetchCards();
    }
    return res;
  };

  const deleteCard = async (id: number | string) => {
    const res = await rfidService.deleteCard(id);
    if (res.success) {
      await fetchCards();
    }
    return res;
  };

  const assignCard = async (payload: RFIDAssignPayload) => {
    const res = await rfidService.assignCard(payload);
    if (res.success) {
      await fetchCards();
    }
    return res;
  };

  return {
    cards,
    readers,
    pagination,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    page,
    setPage,
    refetch: fetchCards,
    refetchReaders: fetchReaders,
    registerCard,
    updateCard,
    deleteCard,
    assignCard,
  };
};
