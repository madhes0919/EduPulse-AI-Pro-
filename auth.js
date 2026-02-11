document.addEventListener('DOMContentLoaded', () => {
    const user = localStorage.getItem('eduUser');
    if (!user) {
        const name = prompt("Enter your name for EduPlus Pro:");
        if (name) {
            localStorage.setItem('eduUser', name);
            document.getElementById('userName').innerText = `Hi, ${name}!`;
        }
    } else {
        document.getElementById('userName').innerText = `Hi, ${user}!`;
    }
});

document.getElementById('logoutBtn').onclick = () => {
    localStorage.removeItem('eduUser');
    location.reload();
};