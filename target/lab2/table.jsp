<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ page import="models.Point" %>
<%
  Point point = (Point) request.getAttribute("point");
  if (point == null) {
    response.sendRedirect("index.jsp");
    return;
  }
%>
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Результат проверки</title>
  <link rel="stylesheet" href="styles/style.css">
</head>
<body>
<div class="container">
  <header class="header">
    <a href="index.jsp"><h1>Лабораторная работа №2</h1></a>
    <h2>ФИО: Казакова Елена Денисовна</h2>
    <h2>Группа: P3230</h2>
    <h2>Вариант: 43</h2>
  </header>

  <div class="content">
    <div class="card">
      <h2>Результат проверки</h2>
      <p>Точка (<b><%= point.getXStr() %></b>, <b><%= point.getYStr() %></b>)
        при R = <b><%= point.getRStr() %></b>:</p>

      <% if (point.isHit()) { %>
      <p><b style="color: green;">Попадание в область</b></p>
      <% } else { %>
      <p><b style="color: red;">Точка вне области</b></p>
      <% } %>

      <p><a href="index.jsp">← Вернуться к форме</a></p>
    </div>
  </div>
</div>
</body>
</html>