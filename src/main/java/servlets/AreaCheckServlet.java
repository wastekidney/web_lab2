package servlets;

import models.Point;
import javax.servlet.*;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class AreaCheckServlet extends HttpServlet {
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        // Проверяем AJAX
        boolean isAjax = "true".equals(request.getParameter("ajax")); // для графика

        try {
            // Получаем значения
            double x = Double.parseDouble(request.getParameter("x"));
            double y = Double.parseDouble(request.getParameter("y"));
            double r = Double.parseDouble(request.getParameter("r"));
            Point point = new Point(x, y, r); // bean

            ServletContext context = getServletContext(); // общая память приложения
            List<Point> points = (List<Point>) context.getAttribute("points");
            if (points == null) {
                points = new ArrayList<>();
                context.setAttribute("points", points); // создаём список
            }
            points.add(point);

            if (isAjax) {
                response.setContentType("application/json"); // данные в формате json
                PrintWriter out = response.getWriter();
                String json = String.format(
                        Locale.US,
                        "{\"x\": %.2f, \"y\": %.2f, \"r\": %.2f, \"hit\": %b}",
                        point.getX(), point.getY(), point.getR(), point.isHit()
                );
                out.printf(json);
            } else {
                request.setAttribute("point", point);
                request.getRequestDispatcher("/table.jsp").forward(request, response); // делегируем
            }

        } catch (NumberFormatException e) {
            if (isAjax) {
                response.setStatus(400);
                response.setContentType("application/json");
                PrintWriter out = response.getWriter();
                out.print("{\"error\":\"Некорректные параметры\"}");
            } else {
                response.sendRedirect(request.getContextPath() + "/controller");
            }
        }
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        doPost(request, response);
    }
}