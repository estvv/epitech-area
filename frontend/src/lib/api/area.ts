import { API_BASE_URL, ApiException } from './api';

export interface Area {
  id: number;
  name: string;
  description?: string;
  is_enabled: boolean;
  user_id: number;
  createdAt: string;
  updatedAt: string;
}

export interface AreaAction {
  id: number;
  action_code: string;
  payload: any;
  area_id: number;
}

export interface AreaReaction {
  id: number;
  reaction_code: string;
  payload: any;
  area_id: number;
}

export interface AreaWithDetails {
  area: Area;
  actions: AreaAction[];
  reactions: AreaReaction[];
}

export interface CreateAreaRequest {
  name: string;
  description?: string;
}

export interface CreateAreaActionRequest {
  action_code: string;
  payload: any;
}

export interface CreateAreaReactionRequest {
  reaction_code: string;
  payload: any;
}

export class AreaApi {
  private static baseUrl = `${API_BASE_URL}/api/areas`;

  private static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new ApiException(response.status, data.error || 'An error occured.', data);
      }

      return data;
    } catch (error) {
      if (error instanceof ApiException) {
        throw error;
      }

      throw new ApiException(0, 'Connexion error.', error);
    }
  }

  static async getAreas(): Promise<Area[]> {
    return this.request<Area[]>('');
  }

  static async createArea(data: CreateAreaRequest): Promise<Area> {
    return this.request<Area>('', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async getAreaById(id: number): Promise<Area> {
    return this.request<Area>(`/${id}`);
  }

  static async getAreaWithDetails(id: number): Promise<AreaWithDetails> {
    return this.request<AreaWithDetails>(`/${id}`);
  }

  static async updateArea(id: number, data: Partial<CreateAreaRequest>): Promise<Area> {
    return this.request<Area>(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteArea(id: number): Promise<void> {
    return this.request<void>(`/${id}`, {
      method: 'DELETE',
    });
  }

  static async enableArea(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/${id}/enable`, {
      method: 'POST',
    });
  }

  static async disableArea(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/${id}/disable`, {
      method: 'POST',
    });
  }

  static async createAreaAction(areaId: number, data: CreateAreaActionRequest): Promise<any> {
    return this.request<any>(`/${areaId}/actions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async createAreaReaction(areaId: number, data: CreateAreaReactionRequest): Promise<any> {
    return this.request<any>(`/${areaId}/reactions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async deleteAreaActionById(areaId: number, actionId: number): Promise<void> {
    return this.request<void>(`/${areaId}/actions/${actionId}`, {
      method: 'DELETE',
    });
  }

  static async deleteAreaReactionById(areaId: number, reactionId: number): Promise<void> {
    return this.request<void>(`/${areaId}/reactions/${reactionId}`, {
      method: 'DELETE',
    });
  }
}
