import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { User } from '../../services/interfaces/user';

@Component({
  selector: 'app-network-find-hubbies',
  imports: [FormsModule],
  templateUrl: './network-find-hubbies.html',
  styleUrl: './network-find-hubbies.css',
})
export class NetworkFindHubbies {
  searchVal = signal('');
  searchableUsers: User[] = [];

  filteredUsers = computed(() => {
    const query = this.searchVal().toLowerCase().trim();

    if (!query) return this.searchableUsers;
    // return this.searchableUsers.filter((item) =>
    //   item.firstname.toLowerCase().includes(query),
    // );

    return this.searchableUsers.filter((item) => {
      const firstName = item.firstname?.toLowerCase() ?? '';
      const lastName = item.lastname?.toLowerCase() ?? '';
      const role = item.role?.toLowerCase() ?? '';
      const email = item.email?.toLowerCase() ?? '';

      return (
        firstName.includes(query) ||
        lastName.includes(query) ||
        role.includes(query) ||
        email.includes(query)
      );
    });
  });

  filters = signal([
    { value: 'topDevs', label: 'Weeks Top Developer', checked: false },
    { value: 'seniorDevs', label: 'Senior Developers', checked: false },
    { value: 'angDevs', label: 'Angular Developers', checked: false },
  ]);
  showFilters = signal(false);
  toggleFilters() {
    this.showFilters.update((open) => !open);
  }

  applyFilters() {
    const activeFilters = this.filters()
      .filter((f) => f.checked)
      .map((f) => f.value);
    console.log('Selected filters:', activeFilters);
    // Add your filtering logic for your data array here
  }

  sendNetworkRequest(user: any) {
    //TODO: Implement the logic to send a MESSAGE for the selected user and if they have notifications turned on and email address valid, send them an email as well.
    console.log('sending a request for: ', user);
  }
}
