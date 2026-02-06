let centerX = 204;
let centerY = 204;
let R = 170;

let canvas = null;
let context = null;

let notificationEl = null;
let notificationTimer = null;

let contextPath = '';

function ensureNotification() {
    if (notificationEl) return;
    notificationEl = document.getElementById("notification");
    if (!notificationEl) {
        notificationEl = document.createElement("div");
        notificationEl.id = "notification";
        notificationEl.className = "notification error";
        notificationEl.style.display = "none";
        document.body.appendChild(notificationEl);
    }
}

function showNotification(message, isError = true, timeout = 2000) {
    ensureNotification();
    if (!notificationEl) return;

    notificationEl.textContent = message;
    notificationEl.classList.toggle("error", !!isError);
    notificationEl.style.display = "block";

    if (notificationTimer) {
        clearTimeout(notificationTimer);
    }
    notificationTimer = setTimeout(() => {
        notificationEl.style.display = "none";
    }, timeout);
}

function _normalizeDecimal(str) {
    if (typeof str !== "string") return null;
    let s = str.trim().replace(",", ".");

    if (!/^[-+]?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;

    let sign = 1;
    if (s[0] === "-" || s[0] === "+") {
        sign = s[0] === "-" ? -1 : 1;
        s = s.slice(1);
    }

    let [intp, fracp = ""] = s.split(".");
    if (!intp) intp = "0";

    intp = intp.replace(/^0+(?=\d)/, "");
    if (intp === "") intp = "0";

    const scale = fracp.length;
    const digits = (intp + fracp).replace(/^0+(?=\d)/, "") || "0";
    return { sign, digits, scale };
}

// Сравнение десятичных чисел
function cmpDecimalStrings(a, b) {
    const A = _normalizeDecimal(a);
    const B = _normalizeDecimal(b);
    if (!A || !B) return NaN;

    if (A.digits === "0" && B.digits === "0") return 0;

    const maxScale = Math.max(A.scale, B.scale);
    const aDigits = A.digits + "0".repeat(maxScale - A.scale);
    const bDigits = B.digits + "0".repeat(maxScale - B.scale);

    if (A.sign !== B.sign) return A.sign > B.sign ? 1 : -1;

    const aBig = BigInt((A.sign < 0 ? "-" : "") + aDigits);
    const bBig = BigInt((B.sign < 0 ? "-" : "") + bDigits);

    if (aBig === bBig) return 0;
    return aBig > bBig ? 1 : -1;
}

// Проверка поля X
function getErrorX() {
    const input = document.getElementById("input_x");
    const raw = input ? input.value.trim() : "";

    if (raw === "") return "X не должен быть пустым";
    if (_normalizeDecimal(raw) == null) return "X должен быть числом";

    const lo = cmpDecimalStrings(raw, "-5");
    const hi = cmpDecimalStrings(raw, "3");
    if (isNaN(lo) || isNaN(hi)) return "X должен быть числом";
    if (lo < 0 || hi > 0) return "X должен быть в диапазоне [-5; 3]";

    return "";
}

// Проверка поля Y
function getErrorY() {
    const radios = document.querySelectorAll('input[name="y"]:checked');
    if (!radios || radios.length === 0) return "Выберите значение Y";
    return "";
}

// Проверка поля R
function getErrorR() {
    const radios = document.querySelectorAll('input[name="r"]:checked');
    if (!radios || radios.length === 0) return "Выберите значение R";
    return "";
}

// Обработка всех ошибок формы
function handleFormErrors() {
    const errors = [getErrorX(), getErrorY(), getErrorR()].filter(Boolean);
    const el = document.getElementById("error-message");
    if (el) {
        el.innerHTML = errors.join("<br>");
        el.style.color = "red";
    }
    return errors.length === 0;
}

// Инициализация валидации формы
function initFormValidation() {
    const form = document.getElementById("form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        if (!handleFormErrors()) {
            e.preventDefault();
        }
    });
}

// получения R
function getCurrentR() {
    const radios = document.getElementsByName("r");
    for (let r of radios) {
        if (r.checked) {
            return parseFloat(r.value);
        }
    }
    return NaN;
}

// Рисование точки на canvas
function drawPoint(x, y, delta = 8) {
    const r = delta / 2;
    context.moveTo(x + r, y);
    context.arc(x, y, r, 0, 2 * Math.PI);
}

// Рисование точки из истории (теперь будет использоваться для точек с сервера)
function drawPointForHistory(mathX, mathY, isHit, rValue) {
    if (!context) {
        initCanvas();
        if (!context) return;
    }

    const r_ = (typeof rValue === 'number' && !isNaN(rValue)) ? rValue : getCurrentR();
    if (!r_ || isNaN(r_)) return;

    // Преобразование координат в пиксели
    const x = mathX * R / r_ + centerX;
    const y = centerY - mathY * R / r_;

    context.beginPath();
    drawPoint(x, y, 8);
    context.fillStyle = isHit ? "green" : "red";
    context.strokeStyle = isHit ? "green" : "red";
    context.fill();
    context.stroke();
}

function drawTextWithDeltaX(text, x, y, delta = 8) {
    context.fillText(text, x + delta, y);
    drawPoint(x, y, 4);
}

function drawTextWithDeltaY(text, x, y, delta = 4) {
    context.fillText(text, x, y - delta);
    drawPoint(x, y, 4);
}

// Отрисовка стрелок
function drawArrow(x, y, arrowDelta, direction) {
    context.moveTo(x, y);
    if (direction === "right") {
        context.lineTo(x - arrowDelta, y - arrowDelta);
    } else {
        context.lineTo(x - arrowDelta, y + arrowDelta);
    }

    context.moveTo(x, y);
    if (direction === "right") {
        context.lineTo(x - arrowDelta, y + arrowDelta);
    } else {
        context.lineTo(x + arrowDelta, y + arrowDelta);
    }
}

// Отрисовка осей координат
function drawAxes(radius, delta) {
    let arrowDelta = 4;
    context.beginPath();

    // Центр
    drawPoint(centerX, centerY, 4);

    // Ось X
    context.moveTo(centerX - radius - delta, centerY);
    context.lineTo(centerX + radius + delta, centerY);
    drawArrow(centerX + radius + delta, centerY, arrowDelta, "right");
    context.fillText("X", centerX + radius + delta, centerY);

    // Ось Y
    context.moveTo(centerX, centerY + radius + delta);
    context.lineTo(centerX, centerY - radius - delta);
    drawArrow(centerX, centerY - radius - delta, arrowDelta, "up");
    context.fillText("Y", centerX, centerY - radius - delta);

    // Подписи на осях
    drawTextWithDeltaY("-R", centerX - radius, centerY);
    drawTextWithDeltaY("-R/2", centerX - radius / 2, centerY);
    drawTextWithDeltaY("R/2", centerX + radius / 2, centerY);
    drawTextWithDeltaY("R", centerX + radius, centerY);

    drawTextWithDeltaX("-R", centerX, centerY + radius);
    drawTextWithDeltaX("-R/2", centerX, centerY + radius / 2);
    drawTextWithDeltaX("R/2", centerX, centerY - radius / 2);
    drawTextWithDeltaX("R", centerX, centerY - radius);

    context.stroke();
}

function drawArea(radius) {
    context.fillStyle = "rgba(10, 14, 255, 0.1)";
    context.strokeStyle = "#0c0fff";

    // Квадрат
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.lineTo(centerX + radius, centerY);
    context.lineTo(centerX + radius, centerY + radius);
    context.lineTo(centerX, centerY + radius);
    context.closePath();
    context.fill();
    context.stroke();

    // Треугольник
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.lineTo(centerX - radius, centerY);
    context.lineTo(centerX, centerY + radius);
    context.closePath();
    context.fill();
    context.stroke();

    // Четверть круга
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.arc(centerX, centerY, radius/2, Math.PI, Math.PI * 3/2, false);
    context.closePath();
    context.fill();
    context.stroke();

    // Сброс цвета
    context.fillStyle = "black";
    context.strokeStyle = "black";
}

// Отрисовка всего графика
function drawPlot() {
    if (!context) return;

    // Очистка canvas
    context.clearRect(0, 0, canvas.width, canvas.height);
    // Отрисовка области
    drawArea(R);
    // Отрисовка осей
    drawAxes(R, 14);
}

// Восстановление точек с сервера при загрузке страницы
function restorePointsFromServer() {
    // Получаем таблицу истории
    const tableBody = document.getElementById("history-body");
    if (!tableBody) return;

    // Проходим по всем строкам таблицы
    const rows = tableBody.getElementsByTagName("tr");

    for (let row of rows) {
        const cells = row.getElementsByTagName("td");
        if (cells.length < 4) continue;

        // Извлекаем данные из ячеек таблицы
        const x = parseFloat(cells[0].textContent.trim());
        const y = parseFloat(cells[1].textContent.trim());
        const r = parseFloat(cells[2].textContent.trim());
        const hitText = cells[3].textContent.trim().toLowerCase();
        const isHit = hitText === "да" || hitText === "yes" || hitText === "true";

        if (isNaN(x) || isNaN(y) || isNaN(r)) continue;

        drawPointForHistory(x, y, isHit, r);
    }
}

// Инициализация canvas
function initCanvas() {
    canvas = document.getElementById("canvas");
    if (!canvas) return;

    context = canvas.getContext("2d");
    context.font = "12px Verdana";

    drawPlot();

    // Восстанавливаем точки с сервера
    restorePointsFromServer();

    // Обработчик клика по canvas
    canvas.onclick = (event) => {
        const rect = canvas.getBoundingClientRect();

        // Масштабирование координат мыши к canvas
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        let xCanvas = (event.clientX - rect.left) * scaleX;
        let yCanvas = (event.clientY - rect.top) * scaleY;

        // Преобразование в координаты
        let mathX = xCanvas - centerX;
        let mathY = centerY - yCanvas;

        // Получаем R
        let r_ = getCurrentR();
        if (!r_ || isNaN(r_)) {
            showNotification("Сначала выберите значение R!", true);
            return;
        }

        // Преобразование в значения для отправки на сервер
        let x_ = mathX / R * r_;
        let y_ = mathY / R * r_;

        // ajax запрос
        const params = new URLSearchParams();
        params.append("x", x_.toFixed(20));
        params.append("y", y_.toFixed(20));
        params.append("r", r_.toFixed(20));
        params.append("ajax", "true");

        fetch(contextPath + '/controller', {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Accept": "application/json"
            },
            body: params.toString()
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP ошибка ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data.error) {
                    showNotification(data.error, true);
                    return;
                }
                // Отрисовка точки на canvas
                const x = data.x * R / data.r + centerX;
                const y = centerY - data.y * R / data.r;

                context.beginPath();
                drawPoint(x, y, 8);
                context.fillStyle = data.hit ? "green" : "red";
                context.strokeStyle = data.hit ? "green" : "red";
                context.fill();
                context.stroke();

                // Обновление истории в таблице
                const body = document.getElementById("history-body");
                if (body) {
                    const tr = document.createElement("tr");
                    tr.innerHTML =
                        `<td>${data.x.toFixed(20)}</td>` +
                        `<td>${data.y.toFixed(20)}</td>` +
                        `<td>${data.r}</td>` +
                        `<td>${data.hit ? "да" : "нет"}</td>`;
                    body.appendChild(tr);
                }

                showNotification(
                    data.hit ? "Попадание в область!" : "Точка вне области",
                    !data.hit,
                    1500
                );
            })
            .catch(err => {
                console.error("Ошибка при отправке точки:", err);
                showNotification("Ошибка при отправке точки", true);
            });
    };
}

function initializeApp() {
    // Получаем contextPath, если он установлен в глобальной переменной
    if (typeof window.contextPath !== 'undefined') {
        contextPath = window.contextPath;
    }
    // Инициализация валидации формы
    initFormValidation();

    // Инициализация canvas
    initCanvas();
}

document.addEventListener("DOMContentLoaded", initializeApp);