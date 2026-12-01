import { AuthService } from '../services/auth.service.js';

export const AuthController = {
  async login(req, res) {
    const { email, password } = req.validated.body;
    res.json(await AuthService.login(email, password));
  },

  async me(req, res) {
    res.json(await AuthService.getProfile(req.user.id));
  },

  async changePassword(req, res) {
    const { currentPassword, newPassword } = req.validated.body;
    await AuthService.changePassword(req.user.id, currentPassword, newPassword);
    res.status(204).end();
  },
};
