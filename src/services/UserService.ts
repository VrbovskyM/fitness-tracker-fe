
import { ServiceContainer } from './ServiceContainer';

export class UserService {
  private repository = ServiceContainer.getUserRepository()
}
