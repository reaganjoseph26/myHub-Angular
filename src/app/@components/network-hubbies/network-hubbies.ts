import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-network-hubbies',
  imports: [FormsModule],
  templateUrl: './network-hubbies.html',
  styleUrl: './network-hubbies.css',
})
export class NetworkHubbies {
  hubbies: any = [];
  searchVal = signal('');

  filteredHubbies = computed(() => {
    const query = this.searchVal().toLowerCase().trim();

    if (!query) return this.hubbies;
    return this.hubbies.filter(
      (item: { firstname: string; lastname: string; username: string }) => {
        const firstName = item.firstname?.toLowerCase() ?? '';
        const lastName = item.lastname?.toLowerCase() ?? '';
        const username = item.username?.toLowerCase() ?? '';

        return (
          firstName.includes(query) ||
          lastName.includes(query) ||
          username.includes(query)
        );
      },
    );

    // return this.testUsers.filter((item) =>
    //   item.name.toLowerCase().includes(query),
    // );
  });

  hubbiesAction(userId: number, action: string) {
    console.log(userId, 'user');
    console.log(action, 'action');
  }
}
