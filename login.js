const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault(); // chan reload
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const userLogin = {
    email,
    password,
  };
  if (!email) {
    alert("Nhap email");
    return;
  }
  axios
    .post("http://localhost:3000/login", userLogin)
    .then((res) => {
      // Lưu Token và thông tin người dùng.
      localStorage.setItem("accessToken", res.accessToken);
      localStorage.setItem("user", JSON.stringify(res.user));
      location.replace("index.html");
      alert("Đăng nhập thành công");
    })
    .catch(() => {
      alert("Đăng nhập thất bại");
    });
});