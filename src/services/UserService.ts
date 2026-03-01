import { User } from '@/models/UserModel'
import { ServiceContainer } from './ServiceContainer'
import { Theme, Units } from '@/types'

export class UserService {
  private repository = ServiceContainer.getUserRepository()

  async getCurrentUser(): Promise<User | undefined> {
    return await this.repository.getFirst()
  }

  async updateTheme(userId: number, theme: Theme): Promise<void> {
    await this.repository.update({ id: userId, theme })
  }

  async updateUnits(userId: number, units: Units): Promise<void> {
    await this.repository.update({ id: userId, units })
  }

  async updateAnnouncements(userId: number, announcements: Record<string, boolean>): Promise<void> {
    await this.repository.update({ id: userId, announcements })
  }
}
