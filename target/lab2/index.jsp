<%@ page contentType="text/html;charset=UTF-8" language="java" %> <%--как обрабатывать jsp страницу во время компиляции--%>
<%@ page import="java.util.List" %>
<%@ page import="models.Point" %> <%--директивы--%>
<%
  ServletContext context = application; // JSP-переменная, контекст сервлета
  List<Point> points = (List<Point>) context.getAttribute("points"); // bean-компонент
  String contextPath = request.getContextPath(); //  путь приложения на сервере
%>
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Лабораторная работа #2</title>
  <link rel="stylesheet" href="<%= contextPath %>/styles/style.css">
</head>
<body>
<div class="container">
  <header class="profile-header">
    <h1 class="lab-title">
      Лабораторная работа №2 по дисциплине «Веб-программирование»
    </h1>

    <table class="profile-table">
      <thead>
      <tr>
        <th>Группа</th>
        <th>Фамилия</th>
        <th>Имя</th>
        <th>Отчество</th>
        <th>Вариант</th>
      </tr>
      </thead>
      <tbody>
      <tr>
        <td>P3230</td>
        <td>Казакова</td>
        <td>Елена</td>
        <td>Денисовна</td>
        <td>43</td>
      </tr>
      </tbody>
    </table>
  </header>

  <div class="content">
    <div class="main">
      <form action="<%= contextPath %>/controller" method="POST" id="form" class="card">
        <h2 class="form-title">Ввод данных</h2>

        <div class="form-row">
          <span class="form-row-label">X (-5..3):</span>
          <div class="form-row-box">
            <input type="text" id="input_x" name="x" class="field-input"
                   placeholder="Например: -3.5">
          </div>
        </div>

        <div class="form-row">
          <span class="form-row-label">Y:</span>
          <div id="y-container" class="form-row-box input-like">
            <%
              String[] yValues = {"-2", "-1.5", "-1", "-0.5", "0", "0.5", "1", "1.5", "2"};
              for (String yVal : yValues) { // скриплет
            %>
            <label><input type="radio" name="y" value="<%= yVal %>"> <%= yVal %></label>
            <% } %>
          </div>
        </div>

        <div class="form-row">
          <span class="form-row-label">R (1..5):</span>
          <div id="r-container" class="form-row-box input-like">
            <% for (int i = 1; i <= 5; i++) { %>
            <label><input type="radio" name="r" value="<%= i %>"> <%= i %></label>
            <% } %>
          </div>
        </div>

        <p id="error-message"></p>
        <button type="submit" class="btn btn-primary">Проверить</button>
      </form>
    </div>

    <div class="sidebar">
      <div class="card">
        <canvas id="canvas" width="400" height="400"></canvas>
        <p style="text-align: center; margin-top: 10px; color: #666;">
          Кликните по графику, чтобы проверить точку
        </p>
      </div>
    </div>
  </div>

  <div class="card stack-lg">
    <div class="results-bar">
      <h2>История запросов</h2>
      <form action="<%= contextPath %>/controller" method="GET">
        <input type="hidden" name="clear" value="true">
        <button type="submit" class="btn btn-primary">Очистить историю</button>
      </form>
    </div>

    <div class="table-wrap">
      <table class="history-table">
        <thead>
        <tr>
          <th>X</th>
          <th>Y</th>
          <th>R</th>
          <th>Попадание</th>
        </tr>
        </thead>
        <tbody id="history-body">
        <% if (points != null && !points.isEmpty()) { // скриплеты
          for (Point point : points) { %>
        <tr>
          <td><%= point.getXStr() %></td> <%-- вызывает геттер --%>
          <td><%= point.getYStr() %></td> <%-- выражения --%>
          <td><%= point.getRStr() %></td>
          <td><%= point.isHit() ? "да" : "нет" %></td>
        </tr>
        <% }
        } %>
        </tbody>
      </table>
    </div>
  </div>
</div>

<script>
  window.contextPath = '<%= contextPath %>'; <%-- Передача contextPath в js --%>
</script>

<script src="<%= contextPath %>/js/index.js"></script>

<script>
  window.onload = function() { // после загрузки страницы
    if (typeof initCanvas === 'function') initCanvas(); // инициализация Canvas

    <% if (points != null) {
        for (Point point : points) { %>
    drawPointForHistory(
            <%= point.getX() %>,
            <%= point.getY() %>,
            <%= point.isHit() %>,
            <%= point.getR() %>
    );
    <% }
    } %>
  };
</script>
</body>
</html>