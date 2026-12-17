// ==========================================
// 1. Supabase 数据库配置
// ==========================================

const SUPABASE_URL = "https://llxbmdyhisogufyxyoph.supabase.co";

const SUPABASE_KEY = "sb_publishable_Jx5DjkGuoso45-aVi9-FZg_4dZ4tdRX";

const TREE_ID = "11111111-1111-4111-8111-111111111111";

let db = null;

if (window.supabase && window.supabase.createClient) {
    db = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );
} else {
    console.error("Supabase 初始化失败，请检查 HTML 中的 Supabase CDN。");
}


// ==========================================
// 2. 页面初始化
// ==========================================

function getElement(id) {
    return document.getElementById(id);
}


// ==========================================
// 3. 进入圣诞树
// ==========================================

function enterTree() {
    const welcome = getElement("welcome");
    const main = getElement("main");

    if (!welcome || !main) {
        console.error("找不到 welcome 或 main 元素");
        return;
    }

    welcome.style.display = "none";
    main.style.display = "flex";
}


// ==========================================
// 4. 贺卡弹窗
// ==========================================

function showCard() {
    const modal = getElement("modal");

    if (modal) {
        modal.style.display = "flex";
    }
}

function closeCard() {
    const modal = getElement("modal");

    if (modal) {
        modal.style.display = "none";
    }
}


// ==========================================
// 5. 提交贺卡
// ==========================================

let isSubmitting = false;

async function submitCard() {

    if (isSubmitting) {
        return;
    }

    if (!db) {
        alert("数据库连接失败，请刷新页面后重试！");
        return;
    }

    const nicknameInput = getElement("nickname");
    const messageInput = getElement("message");

    if (!nicknameInput || !messageInput) {
        alert("找不到贺卡输入框，请检查 HTML。");
        return;
    }

    const name = nicknameInput.value.trim();
    const message = messageInput.value.trim();

    // 检查内容
    if (!name || !message) {
        alert("请填写昵称和祝福内容哦！");
        return;
    }

    if (name.length > 30 || message.length > 500) {
        alert("昵称最多30字，祝福最多500字哦！");
        return;
    }

    const button = document.querySelector(".card button");

    isSubmitting = true;

    if (button) {
        button.disabled = true;
        button.textContent = "正在挂上祝福...";
    }

    try {

        const { data, error } = await db
            .from("christmas_cards")
            .insert({
                tree_id: TREE_ID,
                nickname: name,
                message: message
            })
            .select();

        if (error) {
            console.error("贺卡提交错误：", error);

            alert(
                "提交失败：" +
                error.message
            );

            return;
        }

        console.log("贺卡提交成功：", data);

        alert("🎄 你的祝福已经成功送达！");

        nicknameInput.value = "";
        messageInput.value = "";

        closeCard();

        // 如果存在贺卡读取函数，则刷新贺卡
        if (typeof loadCards === "function") {
            await loadCards();
        }

    } catch (error) {

        console.error("提交异常：", error);

        alert("提交失败，请检查网络连接。");

    } finally {

        isSubmitting = false;

        if (button) {
            button.disabled = false;
            button.textContent = "挂上圣诞树";
        }
    }
}


// ==========================================
// 6. 圣诞倒计时（北京时间）
// ==========================================

function countdown() {

    const now = new Date();

    const year = Number(
        new Intl.DateTimeFormat("en", {
            timeZone: "Asia/Shanghai",
            year: "numeric"
        }).format(now)
    );

    let target = new Date(
        `${year}-12-25T00:00:00+08:00`
    );

    if (now.getTime() >= target.getTime()) {
        target = new Date(
            `${year + 1}-12-25T00:00:00+08:00`
        );
    }

    const diff = target.getTime() - now.getTime();

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000) % 24;
    const minutes = Math.floor(diff / 60000) % 60;
    const seconds = Math.floor(diff / 1000) % 60;

    const elements = {
        days,
        hours,
        minutes,
        seconds
    };

    Object.entries(elements).forEach(([id, value]) => {

        const element = getElement(id);

        if (element) {
            element.textContent = String(value).padStart(2, "0");
        }

    });
}

countdown();

setInterval(countdown, 1000);


// ==========================================
// 7. 飘雪效果
// ==========================================

const canvas = getElement("snow");

if (canvas) {

    const ctx = canvas.getContext("2d");

    let snowflakes = [];

    function resizeCanvas() {

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

    }

    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();

    for (let i = 0; i < 100; i++) {

        snowflakes.push({

            x: Math.random() * canvas.width,

            y: Math.random() * canvas.height,

            radius: Math.random() * 3 + 1,

            speed: Math.random() * 1.5 + 0.5

        });

    }

    function drawSnow() {

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "rgba(255,255,255,.8)";

        snowflakes.forEach(s => {

            ctx.beginPath();

            ctx.arc(
                s.x,
                s.y,
                s.radius,
                0,
                Math.PI * 2
            );

            ctx.fill();

            s.y += s.speed;

            s.x += Math.sin(s.y / 30) * 0.5;

            if (s.y > canvas.height) {

                s.y = -10;

                s.x = Math.random() * canvas.width;

            }

        });

        requestAnimationFrame(drawSnow);

    }

    drawSnow();

}


// ==========================================
// 8. 圣诞树装饰球
// ==========================================

const decorations = getElement("decorations");

if (decorations) {

    const positions = [

        [48, 65],
        [35, 100],
        [60, 110],
        [25, 155],
        [48, 170],
        [72, 155],
        [18, 220],
        [38, 235],
        [60, 215],
        [80, 225]

    ];

    positions.forEach((p, i) => {

        const ball = document.createElement("span");

        ball.className = "ball";

        ball.textContent = ["✦", "●", "✧"][i % 3];

        ball.style.left = p[0] + "%";

        ball.style.top = p[1] + "px";

        ball.style.color = [
            "#fff1c4",
            "#c5d5ff",
            "#e7c9ff"
        ][i % 3];

        decorations.appendChild(ball);

    });

}


// ==========================================
// 9. 暴露页面函数
// ==========================================

window.enterTree = enterTree;

window.showCard = showCard;

window.closeCard = closeCard;

window.submitCar
// 连续点击圣诞树顶部星星5次，打开主人登录
let adminClickCount = 0;
let adminClickTimer;

document.querySelector(".tree-star").addEventListener("click", function () {
    adminClickCount++;

    clearTimeout(adminClickTimer);

    adminClickTimer = setTimeout(() => {
        adminClickCount = 0;
    }, 2000);

    if (adminClickCount >= 5) {
        adminClickCount = 0;
        showAdminLogin();
    }
});

// 打开主人登录窗口
function showAdminLogin() {
    document.getElementById("adminModal").style.display = "flex";
}

// 关闭主人登录窗口
function closeAdminLogin() {
    document.getElementById("adminModal").style.display = "none";
}
// 主人登录
async function adminLogin() {
    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;

    const button = document.querySelector("#adminModal button");

    button.disabled = true;
    button.textContent = "登录中...";

    try {
        const { data, error } = await db.functions.invoke(
            "admin-login",
            {
                body: {
                    username,
                    password
                }
            }
        );

        if (error) {
            throw error;
        }

        if (data.error) {
            alert(data.error);
            return;
        }

        if (data.success && data.session) {
            const { error: sessionError } = await db.auth.setSession({
                access_token: data.session.access_token,
                refresh_token: data.session.refresh_token
            });

            if (sessionError) {
                throw sessionError;
            }

            alert("主人登录成功！");
            closeAdminLogin();

            return;
        }

        alert("登录失败，请稍后重试");

    } catch (error) {
        console.error("登录错误：", error);
        alert("登录服务暂时不可用，请稍后再试");
    } finally {
        button.disabled = false;
        button.textContent = "登录";
    }
}