# Orbit — Education Management (Spring Boot)

Orbit is a role-based education management system (ADMIN / TEACHER / STUDENT) built with **Java 21 + Spring Boot + Thymeleaf + MySQL**.

## Run

```text
.\mvnw.cmd spring-boot:run
```

Open `http://localhost:8082/`.

Configuration lives in `src/main/resources/application.properties` (port `8082`, MySQL database `orbitdb`, `root` / `root`, `ddl-auto=update`).

## Demo accounts

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

The login page also has an admin one-click shortcut.

## Project layout

```text
pom.xml, mvnw, mvnw.cmd, .mvn/      Maven wrapper + Spring Boot build
src/main/java/...                  Application, controllers, JPA entities,
                                   repositories, filters and services
src/main/resources/
  application.properties           Datasource, JPA and server config
  templates/                       Thymeleaf pages and fragments
  static/css, static/js            Styles and interaction scripts
```

JavaScript handles browser interactions only (modals, validation, table search/filter, timetable/meeting schedule forms, leave requests, notifications, exports, light/dark theme).
