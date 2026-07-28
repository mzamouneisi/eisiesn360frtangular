import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { DataSharingService } from 'src/app/service/data-sharing.service';
import { LoggerService } from 'src/app/service/logger.service';

/**
 * Guard d'autorisation : n'autorise l'acces qu'aux utilisateurs authentifies
 * dont le role figure dans `data.roles` de la route.
 */
@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(private logger: LoggerService, private authService: DataSharingService, private router: Router) { }

  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const url: string = state.url;

    if (!this.authService.isLoggedIn()) {
      this.authService.redirectToUrl = url;
      if (this.router.url !== '/login') {
        this.router.navigate(['/login']);
      }
      return false;
    }

    const allowedRoles: string[] = next.data?.roles || [];
    const role: string = this.authService.userConnected?.role;

    if (allowedRoles.includes(role)) {
      return true;
    }

    this.logger.warn('RoleGuard: acces refuse', { url, allowedRoles });
    this.router.navigate(['/home']);
    return false;
  }
}
