import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PostService, Post } from '../../services/post.service';
import { CategoryService, Category } from '../../services/category.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './post-list.component.html',
  styleUrl: './post-list.component.css'
})
export class PostListComponent implements OnInit {
  posts = signal<Post[]>([]);
  categories = signal<Category[]>([]);
  selectedCategory = signal<string>('');
  sortOrder = signal<string>('desc');
  searchQuery = signal<string>('');
  currentPage = signal<number>(1);
  postsPerPage = 20;

  filteredPosts = computed(() => {
    let result = this.posts();

    if (this.selectedCategory()) {
      result = result.filter(p => p.category.name === this.selectedCategory());
    }

    if (this.searchQuery()) {
      const query = this.searchQuery().toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.content.toLowerCase().includes(query)
      );
    }

    result = [...result].sort((a, b) => {
      const dateA = new Date(a.createdDate).getTime();
      const dateB = new Date(b.createdDate).getTime();
      return this.sortOrder() === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return result;
  });

  paginatedPosts = computed(() => {
    const start = (this.currentPage() - 1) * this.postsPerPage;
    return this.filteredPosts().slice(start, start + this.postsPerPage);
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredPosts().length / this.postsPerPage);
  });

  constructor(
    private postService: PostService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.postService.getAll().subscribe({
      next: (posts) => this.posts.set(posts),
      error: (err) => console.error('Erreur:', err)
    });

    this.categoryService.getAll().subscribe({
      next: (categories) => this.categories.set(categories),
      error: (err) => console.error('Erreur:', err)
    });
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      window.scrollTo(0, 0);
    }
  }

  resetFilters(): void {
    this.selectedCategory.set('');
    this.sortOrder.set('desc');
    this.searchQuery.set('');
    this.currentPage.set(1);
  }

  getPages(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }
}
