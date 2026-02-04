package models;

import java.io.Serializable;
import java.time.LocalDateTime;

public class Point implements Serializable {
    private double x;
    private double y;
    private double r;
    private boolean hit;
    private LocalDateTime time;

    public Point() {}

    public Point(double x, double y, double r) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.time = LocalDateTime.now();
        this.hit = checkHit();
    }

    private boolean checkHit() {
        boolean inRectangle = (x >= 0 && x <= r) && (y >= -r && y <= 0);
        boolean inTriangle = (x >= -r && x <= 0) && (y >= -r && y <= 0) && (y >= -x - r);
        boolean inCircle = (x <= 0 && y >= 0) && (x*x + y*y <= (r/2)*(r/2));

        return inRectangle || inTriangle || inCircle;
    }

    // геттеры
    public double getX() { return x; }
    public double getY() { return y; }
    public double getR() { return r; }
    public boolean isHit() { return hit; }
    public LocalDateTime getTime() { return time; }

    public String getXStr() { return Double.toString(x); }
    public String getYStr() { return Double.toString(y); }
    public String getRStr() { return Double.toString(x); }
}