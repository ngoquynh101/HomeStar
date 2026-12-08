const BLOG_JSON_PATH = '../assets/data/blogs.json';

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('blogListContainer');

    fetch(BLOG_JSON_PATH)
        .then(res => res.json())
        .then(data => {
            const blogs = data.blogs || [];
            container.innerHTML = blogs.map(blog => `
                <div class="col-12 col-md-6 col-lg-4">
                    <a href="blog_detail.html?id=${blog.id}" class="blog-card">
                        <img src="${blog.thumbnail}" alt="${blog.title}" class="blog-card-img">
                        <div class="blog-card-content">
                            <h3 class="blog-card-title">${blog.title}</h3>
                            <p class="blog-card-excerpt">${blog.excerpt}</p>
                        </div>
                    </a>
                </div>
            `).join('');
        })
        .catch(err => console.error('Lỗi tải danh sách blog:', err));

    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('newsletterEmail');
            alert(`Cảm ơn bạn! Đã đăng ký nhận bản tin qua email: ${emailInput.value}`);
            emailInput.value = '';
        });
    }
});