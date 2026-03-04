import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PostService } from '../../services/post.service';
import { CategoryService, Category } from '../../services/category.service';
import Swal from 'sweetalert2';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
});

@Component({
  selector: 'app-add-post',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './add-post.component.html',
  styleUrl: './add-post.component.css'
})
export class AddPostComponent implements OnInit {
  postForm: FormGroup;
  categories = signal<Category[]>([]);

  constructor(
    private fb: FormBuilder,
    private postService: PostService,
    private categoryService: CategoryService,
    private router: Router
  ) {
    this.postForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(150)]],
      categoryId: ['', Validators.required],
      content: ['', [Validators.required, Validators.maxLength(2500)]]
    });
  }

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: (categories) => this.categories.set(categories),
      error: (err) => console.error('Erreur categories:', err)
    });
  }

  get title() { return this.postForm.controls['title']; }
  get categoryId() { return this.postForm.controls['categoryId']; }
  get content() { return this.postForm.controls['content']; }

  onSubmit(): void {
    if (this.postForm.invalid) {
      this.postForm.markAllAsTouched();
      Toast.fire({
        icon: 'error',
        title: 'Please review your post'
      });
      return;
    }
    this.postService.create(this.postForm.value).subscribe({
      next: () => {
        Toast.fire({
          icon: 'success',
          title: 'Post Submitted Successfully'
        });
        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error('Erreur création post:', err);
        Toast.fire({
          icon: 'error',
          title: 'An error occurred'
        });
      }
    });
  }
}
