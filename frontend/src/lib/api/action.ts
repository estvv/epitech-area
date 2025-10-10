import { Service } from './service';

export interface Action {
  id: number;
  code: string;
  name: string;
  description?: string;
  service_id: number;
  service?: Service;
  icon?: string;
}
