import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  ActivatedRoute,
} from '@angular/router';
import { NetworkHubbies } from '../network-hubbies/network-hubbies';
import { NetworkMessages } from '../network-messages/network-messages';
import { NetworkNews } from '../network-news/network-news';

@Component({
  selector: 'app-network',
  imports: [FormsModule, RouterLink, RouterOutlet, RouterLinkActive],
  templateUrl: './network.html',
  styleUrl: './network.css',
})
export class Network {
  //data = inject(ActivatedRoute).snapshot.data;
 

  onRouteActivated(componentRef: any) {
    if (componentRef instanceof NetworkMessages) {
      console.log('NetworkMessages component activated');
      // Direct assignment or passing a signal reference
      // componentRef.profileData = this.profileForm();
      // componentRef.roles = this.data['roles'][0] || [];
    }

    if (componentRef instanceof NetworkHubbies) {
      console.log('NetworkMessages component activated');
      //componentRef.preferencesData = this.preferencesForm();
    }

    if (componentRef instanceof NetworkHubbies) {
      console.log('NetworkMessages component activated');
      //componentRef.privacyData = this.privacyForm();
    }
    if (componentRef instanceof NetworkNews) {
      console.log('NetworkMessages component activated');
      //componentRef.privacyData = this.privacyForm();
    }
  }
}
