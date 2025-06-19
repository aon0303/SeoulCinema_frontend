import { ClientLevel, ClientLevelRequest } from '@/types/member/clientLevel';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

// API 요청 헬퍼 함수
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('admin_token');
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API 요청 실패: ${response.status} - ${errorText}`);
  }

  return response.json();
}

export const clientLevelApi = {
    // 모든 등급 조회
    getAllLevels: async (): Promise<ClientLevel[]> => {
        return apiRequest<ClientLevel[]>('/admin/client-levels');
    },

    // 새 등급 생성
    createLevel: async (level: ClientLevelRequest): Promise<ClientLevel> => {
        return apiRequest<ClientLevel>('/admin/client-levels', {
            method: 'POST',
            body: JSON.stringify(level),
        });
    },

    // 등급 수정
    updateLevel: async (levelId: number, level: Partial<ClientLevelRequest>): Promise<ClientLevel> => {
        return apiRequest<ClientLevel>(`/admin/client-levels/${levelId}`, {
            method: 'PUT',
            body: JSON.stringify(level),
        });
    },

    // 등급 삭제
    deleteLevel: async (levelId: number): Promise<void> => {
        const token = localStorage.getItem('admin_token');
        
        const config: RequestInit = {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
        };

        const response = await fetch(`${API_BASE_URL}/admin/client-levels/${levelId}`, config);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API 요청 실패: ${response.status} - ${errorText}`);
        }

        // 204 No Content 응답은 JSON 파싱하지 않음
        if (response.status !== 204) {
            await response.json();
        }
    }
}; 