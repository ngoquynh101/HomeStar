const BLOG_JSON_PATH = '../assets/data/blogs.json';

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const blogId = urlParams.get('id');

    fetch(BLOG_JSON_PATH)
        .then(res => {
            if (!res.ok) throw new Error('Không tải được blogs.json');
            return res.json();
        })
        .then(data => {
            const blogs = data.blogs || [];
            const blog = blogId ? blogs.find(b => b.id === blogId) : blogs[0];

            if (!blog) {
                document.querySelector('.blog-detail-box').innerHTML =
                    `<h3 class="text-center py-5">Không tìm thấy bài viết!</h3>`;
                return;
            }

            // 1. Đổ thông tin tiêu đề, ngày đăng, breadcrumb
            document.title = `${blog.title} - Homestar`;
            document.getElementById('breadcrumb-blog-title').innerText = blog.title;
            document.getElementById('blog-title').innerText = blog.title;
            document.getElementById('blog-date').innerText = blog.date;
            document.getElementById('blog-lead').innerHTML = blog.lead || blog.excerpt;

            // 2. Ảnh chính & chú thích ảnh (nếu có)
            const imgEl = document.getElementById('blog-image');
            imgEl.src = blog.thumbnail;
            imgEl.alt = blog.title;
            document.getElementById('blog-image-caption').innerText = blog.caption || '';

            // 3. Render nội dung chi tiết từng mục (1, 2, 3...)
            const contentEl = document.getElementById('blog-content');
            if (blog.sections && blog.sections.length > 0) {
                contentEl.innerHTML = blog.sections.map(sec => `
                    <h2>${sec.heading}</h2>
                    ${sec.paragraphs.map(p => `<p>${p}</p>`).join('')}
                    ${sec.quote ? `<blockquote>${sec.quote}</blockquote>` : ''}
                    ${sec.image ? `
                        <figure class="blog-detail-figure">
                            <img src="${sec.image}" alt="${sec.heading}">
                            ${sec.imageCaption ? `<figcaption>${sec.imageCaption}</figcaption>` : ''}
                        </figure>
                    ` : ''}
                `).join('');
            }

            // 4. Gắn link chia sẻ thật theo URL hiện tại
            const currentUrl = encodeURIComponent(window.location.href);
            const shareTitle = encodeURIComponent(blog.title);
            document.getElementById('shareFb').href = `https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`;
            document.getElementById('shareTw').href = `https://twitter.com/intent/tweet?url=${currentUrl}&text=${shareTitle}`;
            document.getElementById('sharePin').href = `https://pinterest.com/pin/create/button/?url=${currentUrl}&description=${shareTitle}`;

            // 5. Render 3 bài viết liên quan ở cuối trang
            renderRelatedBlogs(blog.id, blogs);
        })
        .catch(err => console.error('Lỗi tải chi tiết blog:', err));

    // Nút copy link
    const copyBtn = document.getElementById('copyLinkBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(window.location.href);
            alert('Đã sao chép liên kết bài viết!');
        });
    }
});

function renderRelatedBlogs(currentId, allBlogs) {
    const container = document.getElementById('relatedBlogsContainer');
    if (!container) return;

    const related = allBlogs.filter(b => b.id !== currentId).slice(0, 3);
    container.innerHTML = related.map(item => `
        <div class="col-12 col-md-4">
            <a href="blog_detail.html?id=${item.id}" class="blog-card">
                <img src="${item.thumbnail}" alt="${item.title}" class="blog-card-img">
                <div class="blog-card-content">
                    <h3 class="blog-card-title">${item.title}</h3>
                    <p class="blog-card-excerpt">${item.excerpt}</p>
                </div>
            </a>
        </div>
    `).join('');
}