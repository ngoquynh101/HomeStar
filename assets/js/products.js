// HIỂN THỊ DANH SÁCH PHÒNG
// Bước 1: Tạo biến lưu danh sách phòng
let danhSachPhong = []; //let: khai báo biến có thể thay đổi giá trị
let danhSachPhongHienTai = [];

// KEY LƯU DANH SÁCH PHÒNG YÊU THÍCH
const FAV_KEY = "tenant";
// LẤY DANH SÁCH PHÒNG YÊU THÍCH
function getFavorites() {
    const saved = localStorage.getItem(FAV_KEY);
    return saved ? JSON.parse(saved) : [];
}
// THÊM HOẶC BỎ PHÒNG KHỎI DANH SÁCH YÊU THÍCH
function toggleFavorite(id) {
    const danhSachYeuThich = getFavorites();
    const viTri = danhSachYeuThich.indexOf(id);

    if (viTri === -1) {
        danhSachYeuThich.push(id);
    } else {
        danhSachYeuThich.splice(viTri, 1);
    }

    localStorage.setItem(FAV_KEY, JSON.stringify(danhSachYeuThich));

    return viTri === -1;
}

// CÁC BIẾN QUẢN LÝ PHÂN TRANG
let soPhongMoiTrang = 8;  // Số phòng hiển thị trên mỗi trang
let trangHienTai = 1;     // Trang đang được chọn
let tongSoTrang = 1;      // Tổng số trang

// TÍNH TỔNG SỐ TRANG
function tinhTongSoTrang(danhSach) {
    tongSoTrang = Math.ceil(danhSach.length / soPhongMoiTrang);

    if (tongSoTrang === 0) {
        tongSoTrang = 1;
    }
}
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

        // Lấy từ khóa tìm kiếm được truyền từ trang chủ
        const thamSoURL = new URLSearchParams(window.location.search);
        const tuKhoa = thamSoURL.get("search");

        // Nếu có từ khóa tìm kiếm từ trang chủ
        if (tuKhoa && tuKhoa.trim() !== "") {

            // Hiển thị từ khóa trong ô tìm kiếm của trang tìm phòng
            document.getElementById("o-tim-kiem").value = tuKhoa;

            // Gọi hàm tìm kiếm đã có
            timKiemPhong(tuKhoa);

        } else {

            // Lấy danh sách ID phòng đã lưu
            const danhSachIdDaLuu = JSON.parse(
                sessionStorage.getItem("homestar_danh_sach_phong")
            );

            // Khôi phục danh sách phòng theo ID đã lưu
            const danhSachKhoiPhuc = danhSachIdDaLuu
                ? danhSachIdDaLuu
                    .map(id => danhSachPhong.find(phong => phong.id === id))
                    .filter(Boolean)
                : danhSachPhong;

            // Hiển thị danh sách đã khôi phục
            hienThiDanhSachPhong(danhSachKhoiPhuc);
        }

        // Hiển thị vị trí các phòng trên bản đồ
        hienThiViTriPhong();

    } catch (error) {
        console.error("Lỗi khi tải dữ liệu phòng:", error);
    }
}

// Bước 3: Gọi hàm để bắt đầu tải dữ liệu
taiDuLieuPhong();

// Bước 4: Viết hàm hiển thị danh sách phòng

function hienThiDanhSachPhong(danhSach) {
    danhSachPhongHienTai = danhSach;

    // Lưu danh sách phòng hiện tại vào sessionStorage
    sessionStorage.setItem(
        "homestar_danh_sach_phong",
        JSON.stringify(danhSach.map(phong => phong.id))
    );

    // Tính tổng số trang theo danh sách phòng hiện tại
    tinhTongSoTrang(danhSach);

    // HIỂN THỊ CÁC NÚT PHÂN TRANG
    function hienThiNutPhanTrang() {
        const khuVucPhanTrang = document.getElementById("phan-trang");

        // Xóa các nút phân trang cũ
        khuVucPhanTrang.innerHTML = "";

        // Tạo nút Trang trước
        const nutTruoc = document.createElement("button");
        nutTruoc.type = "button";
        nutTruoc.className = "nut-phan-trang";
        nutTruoc.innerHTML = "&laquo; Trước";
        nutTruoc.disabled = trangHienTai === 1;

        khuVucPhanTrang.appendChild(nutTruoc);

        // Tạo các nút số trang
        for (let i = 1; i <= tongSoTrang; i++) {
            const nutSoTrang = document.createElement("button");

            nutSoTrang.type = "button";
            nutSoTrang.className = "nut-phan-trang";
            nutSoTrang.textContent = i;

            // Đánh dấu trang hiện tại
            if (i === trangHienTai) {
                nutSoTrang.classList.add("active");
            }

            // Chuyển đến trang được chọn
            nutSoTrang.addEventListener("click", function() {
                trangHienTai = i;

                hienThiDanhSachPhong(danhSachPhongHienTai);
            });

            khuVucPhanTrang.appendChild(nutSoTrang);
        }

        // Tạo nút Trang sau
        const nutSau = document.createElement("button");

        nutSau.type = "button";
        nutSau.className = "nut-phan-trang";
        nutSau.innerHTML = "Sau &raquo;";
        nutSau.disabled = trangHienTai === tongSoTrang;

        khuVucPhanTrang.appendChild(nutSau);

        // Chuyển về trang trước
        nutTruoc.addEventListener("click", function() {
            if (trangHienTai > 1) {
                trangHienTai--;
                hienThiDanhSachPhong(danhSachPhongHienTai);
            }
        });

        // Chuyển sang trang sau
        nutSau.addEventListener("click", function() {
            if (trangHienTai < tongSoTrang) {
                trangHienTai++;
                hienThiDanhSachPhong(danhSachPhongHienTai);
            }
        });
            }

    // Nếu trang hiện tại lớn hơn tổng số trang thì quay về trang cuối
    if (trangHienTai > tongSoTrang) {
        trangHienTai = tongSoTrang;
    }

    // Lấy phần tử HTML chứa danh sách phòng
    const khuVucDanhSach = document.getElementById("danh-sach-phong");

    // Xóa nội dung cũ trước khi hiển thị
    khuVucDanhSach.innerHTML = "";

    // Tính vị trí bắt đầu của danh sách phòng trên trang hiện tại
    const viTriBatDau = (trangHienTai - 1) * soPhongMoiTrang;

    // Lấy tối đa 8 phòng của trang hiện tại
    const danhSachHienThi = danhSach.slice(
        viTriBatDau,
        viTriBatDau + soPhongMoiTrang
    );

    // Duyệt qua từng phòng trong mảng
    danhSachHienThi.forEach(function(phong) { //forEach: đại diện cho 1 phòng cụ thể

        // Tạo một thẻ div để chứa từng phòng
        const theChuaPhong = document.createElement("div");

        // Khung chứa thẻ phòng và nút yêu thích
        theChuaPhong.className = "card-wrap";

        // Tạo nội dung HTML cho thẻ phòng
        // Kiểm tra phòng đã được yêu thích chưa
        const daYeuThich = getFavorites().includes(phong.id);
        theChuaPhong.innerHTML = `
            <a href="product_detail.html?id=${phong.id}" class="card-link">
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
            <button type="button"
                    class="fav-btn ${daYeuThich ? "active" : ""}"
                    data-id="${phong.id}"
                    aria-label="Yêu thích phòng"
                    aria-pressed="${daYeuThich}">
                <i class="${daYeuThich ? "fa-solid" : "fa-regular"} fa-heart"></i>
            </button>
        `;

        // Đưa thẻ phòng vừa tạo vào danh sách
        khuVucDanhSach.appendChild(theChuaPhong);

    });
    // Cập nhật các nút phân trang
    hienThiNutPhanTrang();
}

// CHỨC NĂNG TÌM KIẾM PHÒNG
function timKiemPhong(tuKhoa) {

    // Nếu không được truyền từ khóa thì lấy từ ô tìm kiếm trang tìm phòng
    if (tuKhoa === undefined) {
        tuKhoa = document.getElementById("o-tim-kiem").value;
    }

    tuKhoa = tuKhoa.toLowerCase().trim();

    // Lọc danh sách phòng theo từ khóa
    const ketQuaTimKiem = danhSachPhong.filter(function(phong) {

        // Ghép các thông tin cần tìm kiếm thành một chuỗi
        const thongTinPhong = `
            ${phong.name}
            ${phong.description}
            ${phong.address.zone}
            ${phong.address.detail}
        `.toLowerCase();

        // Kiểm tra thông tin phòng có chứa từ khóa không
        return thongTinPhong.includes(tuKhoa);
    });

    // Quay về trang đầu khi tìm kiếm
    trangHienTai = 1;

    // Hiển thị kết quả tìm kiếm
    hienThiDanhSachPhong(sapXepDanhSach(ketQuaTimKiem));
}

// Hoạt động khi người dùng nhấn nút tìm kiếm hoặc nhấn enter

const nutTimKiem = document.getElementById("btn-tim-kiem");
const oTimKiem = document.getElementById("o-tim-kiem");

// Khi nhấn nút Tìm kiếm
nutTimKiem.addEventListener("click", function() {
    timKiemPhong();
});

// Khi nhấn Enter trong ô tìm kiếm
oTimKiem.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        timKiemPhong();
    }
});

// LỌC DANH SÁCH PHÒNG THEO KHU VỰC

//Chuẩn hóa dữ liệu JSON theo checkbox
function chuanHoaKhuVuc(tenKhuVuc) {

    return tenKhuVuc
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/\s+/g, "-")
        .trim();
}


const nutLoc = document.querySelector(".nut-loc");

nutLoc.addEventListener("click", function() {

    // 1. LẤY KHU VỰC ĐƯỢC CHỌN
    const danhSachKhuVuc = Array.from(
        document.querySelectorAll('input[name="khu-vuc"]:checked')
    ).map(checkbox => checkbox.value);


    // 2. LẤY MỨC GIÁ ĐƯỢC CHỌN
    const danhSachMucGia = Array.from(
        document.querySelectorAll('input[name="gia"]:checked')
    ).map(checkbox => checkbox.value);


    // 3. LẤY MỨC DIỆN TÍCH ĐƯỢC CHỌN
    const danhSachDienTich = Array.from(
        document.querySelectorAll('input[name="dien-tich"]:checked')
    ).map(checkbox => checkbox.value);


    // 4. LẤY TIỆN ÍCH ĐƯỢC CHỌN
    const danhSachTienIch = Array.from(
        document.querySelectorAll('input[name="tien-ich"]:checked')
    ).map(checkbox => checkbox.value);


    // 5. LỌC PHÒNG THEO CẢ 4 ĐIỀU KIỆN
    const ketQuaLoc = danhSachPhong.filter(function(phong) {

        // Kiểm tra khu vực
        const khuVucPhong = chuanHoaKhuVuc(phong.address.zone);

        const dungKhuVuc = danhSachKhuVuc.length === 0 ||
            danhSachKhuVuc.includes(khuVucPhong);


        // Kiểm tra giá
        const dungGia = danhSachMucGia.length === 0 ||
            danhSachMucGia.some(function(mucGia) {

                if (mucGia === "duoi-2m") {
                    return phong.price < 2000000;
                }

                if (mucGia === "2m-4m") {
                    return phong.price >= 2000000 && phong.price <= 4000000;
                }

                if (mucGia === "4m-8m") {
                    return phong.price > 4000000 && phong.price <= 8000000;
                }

                if (mucGia === "tren-8m") {
                    return phong.price > 8000000;
                }
            });


        // Kiểm tra diện tích
        const dungDienTich = danhSachDienTich.length === 0 ||
            danhSachDienTich.some(function(mucDienTich) {

                if (mucDienTich === "duoi-20") {
                    return phong.area < 20;
                }

                if (mucDienTich === "20-50") {
                    return phong.area >= 20 && phong.area <= 50;
                }

                if (mucDienTich === "50-100") {
                    return phong.area > 50 && phong.area <= 100;
                }

                if (mucDienTich === "tren-100") {
                    return phong.area > 100;
                }
            });


        // Kiểm tra tiện ích
        // Lấy tiện ích trong JSON
        const tienIchPhong = phong.amenities || [];

        // Chuẩn hóa tiện ích được chọn từ HTML
        const tienIchDuocChon = danhSachTienIch.map(function(tienIch) {
            return tienIch.replace(/-/g, "");
        });

        // Kiểm tra phòng có đủ tiện ích được chọn không
        const dungTienIch = tienIchDuocChon.length === 0 ||
            tienIchDuocChon.every(function(tienIch) {
                return tienIchPhong.includes(tienIch);
            });    

        // Phòng phải thỏa mãn tất cả điều kiện
        return dungKhuVuc && dungGia && dungDienTich && dungTienIch;
    });


    // 6. HIỂN THỊ KẾT QUẢ
    trangHienTai = 1;
    hienThiDanhSachPhong(sapXepDanhSach(ketQuaLoc));
    });

    // CHỨC NĂNG ĐẶT LẠI
    const nutDatLai = document.querySelector(".nut-dat-lai");

    nutDatLai.addEventListener("click", function() {

        // Lấy tất cả checkbox trong bộ lọc
        const cacCheckbox = document.querySelectorAll(
            '.bo-loc input[type="checkbox"]'
        );

        // Bỏ tích tất cả checkbox
        cacCheckbox.forEach(function(checkbox) {
            checkbox.checked = false;
        });

        // Xóa từ khóa tìm kiếm
        oTimKiem.value = "";

        // Đặt lại lựa chọn sắp xếp
        document.getElementById("chon-sap-xep").value = "";

        // Quay về trang đầu
        trangHienTai = 1;

        // Hiển thị lại toàn bộ phòng
        hienThiDanhSachPhong(danhSachPhong);
    });
    // CHỨC NĂNG SẮP XẾP

    // Lấy ô lựa chọn sắp xếp
    const chonSapXep = document.getElementById("chon-sap-xep");

    // Hàm sắp xếp danh sách phòng
    function sapXepDanhSach(danhSach) {

        // Sao chép mảng để không thay đổi dữ liệu gốc
        const ketQua = [...danhSach];

        // Lấy giá trị đang được chọn
        const luaChon = chonSapXep.value;

        // Giá tăng dần
        if (luaChon === "gia-tang-dan") {
            ketQua.sort((a, b) => a.price - b.price);
        }

        // Giá giảm dần
        else if (luaChon === "gia-giam-dan") {
            ketQua.sort((a, b) => b.price - a.price);
        }

        // Diện tích tăng dần
        else if (luaChon === "dien-tich-tang-dan") {
            ketQua.sort((a, b) => a.area - b.area);
        }

        // Diện tích giảm dần
        else if (luaChon === "dien-tich-giam-dan") {
            ketQua.sort((a, b) => b.area - a.area);
        }

        return ketQua;
    }

    // Khi người dùng thay đổi lựa chọn sắp xếp
    chonSapXep.addEventListener("change", function() {

        trangHienTai = 1;

        // Sắp xếp và hiển thị danh sách hiện tại
        hienThiDanhSachPhong(
            sapXepDanhSach(danhSachPhongHienTai)
        );
    });

// HIỂN THỊ BẢN ĐỒ

// Khai báo biến bản đồ
let map = null;
// Khai báo biến đánh dấu vị trí người dùng
let markerViTriNguoiDung = null;
// Khai báo nhóm dấu ghim của các phòng
let lopDanhDauPhong = null;

// Lấy phần tử chứa bản đồ trong HTML
const mapElement = document.getElementById("map");

if (mapElement) {

    // Khởi tạo bản đồ tại Hà Nội
    map = L.map("map").setView([21.0278, 105.8342], 13);

    // Thêm lớp bản đồ OpenStreetMap
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    // Tạo nhóm chứa các dấu ghim phòng
    lopDanhDauPhong = L.layerGroup().addTo(map);

}
// Lấy vị trí hiện tại của người dùng

// Lấy nút "Vị trí hiện tại" trong HTML
const nutViTri = document.getElementById("btn-vi-tri");

// Kiểm tra nút có tồn tại không
if (nutViTri) {

    // Lắng nghe sự kiện khi người dùng nhấn nút
    nutViTri.addEventListener("click", function() {

        // Kiểm tra trình duyệt có hỗ trợ lấy vị trí không
        if (navigator.geolocation) {

            // Yêu cầu trình duyệt lấy vị trí hiện tại
            navigator.geolocation.getCurrentPosition(

                // Nếu lấy vị trí thành công
                function(position) {

                    // Lấy vĩ độ
                    const latitude = position.coords.latitude;

                    // Lấy kinh độ
                    const longitude = position.coords.longitude;

                    // Cập nhật kích thước bản đồ
                    map.invalidateSize();

                    // Đưa vị trí hiện tại về trung tâm bản đồ
                    map.setView([latitude, longitude], 15, {
                        animate: false
                    });

                    // Kiểm tra dấu ghim đã tồn tại chưa
                    if (markerViTriNguoiDung === null) {

                        // Nếu chưa có thì tạo dấu ghim mới
                        markerViTriNguoiDung = L.marker([latitude, longitude])
                        .addTo(map)
                        .bindPopup("Vị trí hiện tại của bạn", {
                            autoPan: false // Không dịch chuyển bản đồ khi mở Popup
                        });

                    } else {

                        // Nếu đã có thì cập nhật tọa độ dấu ghim cũ
                        markerViTriNguoiDung.setLatLng([latitude, longitude]);

                    }

                    // Hiển thị thông tin vị trí
                    markerViTriNguoiDung.openPopup();

                },

                // Nếu không lấy được vị trí
                function(error) {
                    console.error("Không thể lấy vị trí:", error);
                    alert("Không thể lấy vị trí hiện tại. Hãy cấp quyền truy cập vị trí cho trình duyệt.");
                },

                // Tùy chọn định vị
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0
                }

            );

        } else {
            alert("Trình duyệt không hỗ trợ định vị.");
        }

    });

}
// HIỂN THỊ VỊ TRÍ CÁC PHÒNG TRÊN BẢN ĐỒ
function hienThiViTriPhong() {

    // Xóa các biểu tượng cũ trước khi hiển thị lại
    lopDanhDauPhong.clearLayers();

    // Duyệt qua danh sách phòng
    danhSachPhong.forEach(function(phong) {

        // Lấy tọa độ phòng
        const latitude = phong.location.latitude;
        const longitude = phong.location.longitude;

        // Tạo biểu tượng hình tròn chứa ảnh phòng
        const bieuTuong = L.divIcon({
            className: "",
            html: `
                <div class="bieu-tuong-phong">
                    <img src="${phong.media.images[0]}" alt="${phong.name}">
                </div>
            `,
            iconSize: [48, 48],
            iconAnchor: [24, 24]
        });

        // Đưa biểu tượng phòng lên bản đồ
        L.marker([latitude, longitude], {
            icon: bieuTuong
        })
        .addTo(lopDanhDauPhong)
        .bindPopup(`
            <div>
                <b>${phong.name}</b><br>
                Giá: ${phong.price.toLocaleString("vi-VN")} VNĐ/tháng
                <br>
                <a href="product_detail.html?id=${phong.id}">
                    Xem chi tiết phòng
                </a>
            </div>
        `);
    });
}

// XỬ LÝ KHI NHẤN NÚT YÊU THÍCH
document.addEventListener("click", function(e) {
    const nutYeuThich = e.target.closest(".fav-btn");

    if (!nutYeuThich) return;

    const idPhong = nutYeuThich.dataset.id;
    const daYeuThich = toggleFavorite(idPhong);

    // Cập nhật giao diện trái tim
    nutYeuThich.classList.toggle("active", daYeuThich);
    nutYeuThich.setAttribute("aria-pressed", daYeuThich);

    nutYeuThich.querySelector("i").className = daYeuThich
        ? "fa-solid fa-heart"
        : "fa-regular fa-heart";
});