
// HIỂN THỊ BẢN ĐỒ
const mapElement = document.getElementById("map");

if (mapElement) {
    // Tạo bản đồ tại Hà Nội
    const map = L.map("map").setView([21.0278, 105.8342], 13);

    // Hiển thị bản đồ OpenStreetMap
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
}

// HIỂN THỊ DANH SÁCH PHÒNG
// Bước 1: Tạo biến lưu danh sách phòng
let danhSachPhong = []; //let: khai báo biến có thể thay đổi giá trị

// Bước 2: Viết hàm tải dữ liệu phòng từ file JSON
async function taiDuLieuPhong() { // async: bất đồng bộ, cho phép sử dụng await bên trong hàm, await: chờ dữ liệu trả về
    try {
        // Gửi yêu cầu đọc file JSON
        const response = await fetch("../assets/data/rooms.json"); // fetch: gửi yêu cầu đến file JSON, await: chờ dữ liệu trả về rồi mới thực hiện câu lệnh tiếp theo, response: đối tượng chứa dữ liệu trả về từ file JSON

        // Chuyển dữ liệu JSON thành JavaScript
        const data = await response.json();

        // Lấy mảng rooms trong file JSON
        danhSachPhong = data.rooms;

        // Kiểm tra dữ liệu đã tải được chưa
        console.log(danhSachPhong);
        // Gọi hàm hiển thị danh sách phòng
        hienThiDanhSachPhong(danhSachPhong);

    } catch (error) {
        console.error("Lỗi khi tải dữ liệu phòng:", error);
    }
}

// Bước 3: Gọi hàm để bắt đầu tải dữ liệu
taiDuLieuPhong();

// Bước 4: Viết hàm hiển thị danh sách phòng

function hienThiDanhSachPhong(danhSach) {

    // Lấy phần tử HTML chứa danh sách phòng
    const khuVucDanhSach = document.getElementById("danh-sach-phong");

    // Xóa nội dung cũ trước khi hiển thị
    khuVucDanhSach.innerHTML = "";

    // Duyệt qua từng phòng trong mảng
    danhSach.forEach(function(phong) { //forEach: đại diện cho 1 phòng cụ thể

        // Tạo một thẻ div để chứa từng phòng
        const theChuaPhong = document.createElement("div");

        // Thêm các class Bootstrap
        theChuaPhong.className = "col-12 col-md-6 col-lg-4 mb-4";

        // Tạo nội dung HTML cho thẻ phòng
        theChuaPhong.innerHTML = `
            <a href="product_detail.html" class="card-link">
                <article class="card the-phong"
                    data-room-card
                    data-lat="${phong.location.latitude}"
                    data-lng="${phong.location.longitude}">

                    <div class="khung-anh-phong">
                        <img src="${phong.media.images[0]}" alt="${phong.name}">  
                    </div>

                    <div class="card-body">
                        <h3 class="card-title">${phong.name}</h3>

                        <p class="card-text">
                            Địa chỉ: ${phong.address.detail}, ${phong.address.zone}
                        </p>

                        <p class="card-text">
                            Giá: <b>${phong.price.toLocaleString("vi-VN")} VNĐ/tháng</b>
                            Diện tích: <b>${phong.area}m²</b>
                        </p>
                    </div>

                </article>
            </a>
        `;

        // Đưa thẻ phòng vừa tạo vào danh sách
        khuVucDanhSach.appendChild(theChuaPhong);

    });
}

