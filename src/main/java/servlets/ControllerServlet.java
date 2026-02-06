package servlets;

import models.Point;
import javax.servlet.*;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

public class ControllerServlet extends HttpServlet { // вызывает init()
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) // service()
            throws ServletException, IOException {

        // если запрос равен clear
        if ("true".equals(request.getParameter("clear"))) {
            ServletContext context = getServletContext();
            context.setAttribute("points", new ArrayList<Point>());
            request.getRequestDispatcher("/index.jsp").forward(request, response); // перенаправление на страницу формы
            return;
        }

        String x = request.getParameter("x");
        String y = request.getParameter("y");
        String r = request.getParameter("r");

        // куда передаем запрос
        if (x != null && y != null && r != null && !x.isBlank() && !y.isBlank() && !r.isBlank()) {
            request.getRequestDispatcher("/area-check").forward(request, response); // делегируем
        } else {
            request.getRequestDispatcher("/index.jsp").forward(request, response);
        }
    }

}