import { useState } from "react";
import "./App.css";

const USERS = [
  {
    username: "admin",
    password: "admin123",
    name: "Administrador",
    role: "Administrador",
  },
  {
    username: "cliente_prueba",
    password: "cliente123",
    name: "Cliente de prueba",
    role: "Cliente",
  },
];

function App() {
  const [view, setView] = useState("auth");
  const [user, setUser] = useState(null);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [loginError, setLoginError] = useState("");

  const [surveys, setSurveys] = useState([
    {
      id: 1,
      title: "Satisfacción del curso",
      description: "Encuesta rápida para conocer la opinión de los estudiantes.",
      status: "Publicada",
      createdBy: "admin",
      questions: [
        {
          id: 1,
          text: "¿Recomendarías este curso?",
          options: ["Sí", "No"],
        },
        {
          id: 2,
          text: "¿Cómo calificarías el curso?",
          options: ["1", "2", "3", "4", "5"],
        },
      ],
      responses: [
        {
          id: 1,
          user: "cliente_prueba",
          answers: {
            1: "Sí",
            2: "5",
          },
        },
      ],
    },
  ]);

  const handleLogin = (event) => {
    event.preventDefault();

    const username = event.target.username.value.trim();
    const password = event.target.password.value.trim();

    const foundUser = USERS.find(
      (item) => item.username === username && item.password === password
    );

    if (!foundUser) {
      setLoginError("Usuario o contraseña incorrectos.");
      return;
    }

    setUser(foundUser);
    setLoginError("");
    setView("surveys");
  };

  const logout = () => {
    setUser(null);
    setSelectedSurvey(null);
    setView("auth");
  };

  const handleNav = (target) => {
    const protectedViews = ["surveys", "responses", "analytics", "admin"];

    if (protectedViews.includes(target) && !user) {
      setLoginError("Debes iniciar sesión para acceder a esa sección.");
      setView("auth");
      return;
    }

    setLoginError("");
    setView(target);
  };

  const createSurvey = (event) => {
    event.preventDefault();

    if (!user) {
      alert("Debes iniciar sesión para crear encuestas.");
      setView("auth");
      return;
    }

    const title = event.target.title.value.trim();
    const description = event.target.description.value.trim();
    const questionOne = event.target.questionOne.value.trim();
    const questionTwo = event.target.questionTwo.value.trim();

    const newSurvey = {
      id: Date.now(),
      title,
      description,
      status: "Publicada",
      createdBy: user.username,
      questions: [
        {
          id: Date.now() + 1,
          text: questionOne,
          options: ["Sí", "No"],
        },
        {
          id: Date.now() + 2,
          text: questionTwo,
          options: ["1", "2", "3", "4", "5"],
        },
      ],
      responses: [],
    };

    setSurveys([...surveys, newSurvey]);
    event.target.reset();
    alert("Encuesta creada correctamente.");
  };

  const submitResponse = (event) => {
    event.preventDefault();

    if (!user) {
      alert("Debes iniciar sesión para responder.");
      setView("auth");
      return;
    }

    const formData = new FormData(event.target);
    const answers = {};

    selectedSurvey.questions.forEach((question) => {
      answers[question.id] = formData.get(`question-${question.id}`);
    });

    const updatedSurveys = surveys.map((survey) => {
      if (survey.id === selectedSurvey.id) {
        return {
          ...survey,
          responses: [
            ...survey.responses,
            {
              id: Date.now(),
              user: user.username,
              answers,
            },
          ],
        };
      }

      return survey;
    });

    setSurveys(updatedSurveys);
    setSelectedSurvey(null);
    setView("analytics");
    alert("Respuesta enviada correctamente.");
  };

  const exportCSV = (survey) => {
    let csv = "Encuesta,Pregunta,Respuesta,Usuario\n";

    survey.responses.forEach((response) => {
      survey.questions.forEach((question) => {
        csv += `"${survey.title}","${question.text}","${
          response.answers[question.id] || ""
        }","${response.user}"\n`;
      });
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `${survey.title}.csv`;
    link.click();
  };

  const totalResponses = surveys.reduce(
    (total, survey) => total + survey.responses.length,
    0
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">MS</div>
          <div>
            <h2>MicroSurvey</h2>
            <p>Microencuestas</p>
          </div>
        </div>

        <button
          className={view === "auth" ? "active" : ""}
          onClick={() => handleNav("auth")}
        >
          Autenticación
        </button>

        <button
          className={view === "surveys" ? "active" : ""}
          onClick={() => handleNav("surveys")}
        >
          Encuestas
        </button>

        <button
          className={view === "responses" ? "active" : ""}
          onClick={() => handleNav("responses")}
        >
          Respuestas
        </button>

        <button
          className={view === "analytics" ? "active" : ""}
          onClick={() => handleNav("analytics")}
        >
          Analytics
        </button>

        <button
          className={view === "admin" ? "active" : ""}
          onClick={() => handleNav("admin")}
        >
          Administración
        </button>

        <div className="sidebar-footer">
          {user ? (
            <>
              <p className="user-name">{user.name}</p>
              <p className="user-role">{user.role}</p>
              <button className="logout" onClick={logout}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <p className="user-role">Sesión no iniciada</p>
          )}
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{getPageTitle(view)}</h1>
            <p>{getPageDescription(view)}</p>
          </div>

          {user && (
            <div className="session-pill">
              {user.name} · {user.role}
            </div>
          )}
        </header>

        {view === "auth" && (
          <section className="layout-two">
            <div className="hero-card">
              <span className="tag">Acceso seguro</span>
              <h2>Autenticación</h2>
              <p>
                Permite validar usuarios, controlar acceso por roles y proteger
                las funcionalidades principales del sistema.
              </p>

              <div className="credentials">
                <h3>Usuarios de prueba</h3>
                <p>
                  <strong>Admin:</strong> admin / admin123
                </p>
                <p>
                  <strong>Cliente:</strong> cliente_prueba / cliente123
                </p>
              </div>
            </div>

            <div className="card">
              <h2>Iniciar sesión</h2>

              <form onSubmit={handleLogin}>
                <label>Usuario</label>
                <input
                  name="username"
                  placeholder="Ejemplo: admin"
                  autoComplete="username"
                  required
                />

                <label>Contraseña</label>
                <input
                  name="password"
                  type="password"
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                  required
                />

                {loginError && <p className="error">{loginError}</p>}

                <button className="primary full" type="submit">
                  Entrar a la plataforma
                </button>
              </form>
            </div>
          </section>
        )}

        {view === "surveys" && (
          <>
            <section className="stats">
              <Metric title="Encuestas creadas" value={surveys.length} />
              <Metric title="Respuestas recibidas" value={totalResponses} />
              <Metric title="Usuarios demo" value={USERS.length} />
            </section>

            <section className="layout-two">
              <div className="card">
                <span className="tag">Publicación rápida</span>
                <h2>Crear encuesta</h2>
                <p className="muted">
                  Crea una microencuesta rápida con preguntas simples.
                </p>

                <form onSubmit={createSurvey}>
                  <label>Título</label>
                  <input
                    name="title"
                    required
                    placeholder="Ejemplo: Opinión del servicio"
                  />

                  <label>Descripción</label>
                  <textarea
                    name="description"
                    required
                    placeholder="Describe el objetivo de la encuesta"
                  />

                  <label>Pregunta tipo Sí / No</label>
                  <input
                    name="questionOne"
                    required
                    placeholder="Ejemplo: ¿Recomendarías el servicio?"
                  />

                  <label>Pregunta tipo escala 1 a 5</label>
                  <input
                    name="questionTwo"
                    required
                    placeholder="Ejemplo: ¿Cómo calificarías tu experiencia?"
                  />

                  <button className="primary full" type="submit">
                    Publicar encuesta
                  </button>
                </form>
              </div>

              <div className="card">
                <h2>Encuestas publicadas</h2>

                <div className="survey-list">
                  {surveys.map((survey) => (
                    <div className="survey-card" key={survey.id}>
                      <div>
                        <h3>{survey.title}</h3>
                        <p>{survey.description}</p>
                        <small>
                          {survey.questions.length} preguntas ·{" "}
                          {survey.responses.length} respuestas
                        </small>
                      </div>
                      <span className="status">{survey.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {view === "responses" && (
          <>
            {!selectedSurvey ? (
              <section className="card">
                <span className="tag">Respuestas</span>
                <h2>Responder encuesta</h2>
                <p className="muted">
                  Selecciona una encuesta publicada para registrar una respuesta.
                </p>

                <div className="survey-grid">
                  {surveys.map((survey) => (
                    <article className="survey-card large" key={survey.id}>
                      <div>
                        <h3>{survey.title}</h3>
                        <p>{survey.description}</p>
                        <small>{survey.responses.length} respuestas actuales</small>
                      </div>

                      <button
                        className="primary"
                        onClick={() => setSelectedSurvey(survey)}
                      >
                        Responder
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            ) : (
              <section className="card answer-card">
                <button
                  className="ghost"
                  onClick={() => setSelectedSurvey(null)}
                >
                  ← Volver
                </button>

                <h2>{selectedSurvey.title}</h2>
                <p className="muted">{selectedSurvey.description}</p>

                <form onSubmit={submitResponse}>
                  {selectedSurvey.questions.map((question) => (
                    <div className="question-box" key={question.id}>
                      <h3>{question.text}</h3>

                      <div className="option-grid">
                        {question.options.map((option) => (
                          <label className="option" key={option}>
                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              value={option}
                              required
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button className="primary full" type="submit">
                    Enviar respuesta
                  </button>
                </form>
              </section>
            )}
          </>
        )}

        {view === "analytics" && (
          <section className="card">
            <span className="tag">Insights</span>
            <h2>Analytics</h2>
            <p className="muted">
              Visualización de resultados, conteo de respuestas y exportación de
              datos.
            </p>

            <div className="analytics-list">
              {surveys.map((survey) => (
                <article className="analytics-card" key={survey.id}>
                  <div className="analytics-header">
                    <div>
                      <h3>{survey.title}</h3>
                      <p>{survey.responses.length} respuestas registradas</p>
                    </div>

                    <button onClick={() => exportCSV(survey)}>
                      Exportar CSV
                    </button>
                  </div>

                  {survey.questions.map((question) => (
                    <div className="result-block" key={question.id}>
                      <h4>{question.text}</h4>

                      {question.options.map((option) => {
                        const count = survey.responses.filter(
                          (response) => response.answers[question.id] === option
                        ).length;

                        const percentage =
                          survey.responses.length === 0
                            ? 0
                            : Math.round((count / survey.responses.length) * 100);

                        return (
                          <div className="result-row" key={option}>
                            <div className="result-info">
                              <span>{option}</span>
                              <strong>
                                {count} respuesta(s) · {percentage}%
                              </strong>
                            </div>
                            <div className="bar">
                              <div style={{ width: `${percentage}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </article>
              ))}
            </div>
          </section>
        )}

        {view === "admin" && (
          <section className="card">
            <span className="tag">Administrador</span>
            <h2>Administración</h2>
            <p className="muted">
              Módulo para revisar usuarios, encuestas, respuestas y auditoría
              general del sistema.
            </p>

            {user?.role !== "Administrador" ? (
              <div className="warning">
                Solo el usuario con rol Administrador puede ver esta sección.
              </div>
            ) : (
              <>
                <section className="stats">
                  <Metric title="Usuarios registrados" value={USERS.length} />
                  <Metric title="Encuestas creadas" value={surveys.length} />
                  <Metric title="Respuestas totales" value={totalResponses} />
                </section>

                <div className="admin-table">
                  <h3>Usuarios</h3>

                  {USERS.map((item) => (
                    <div className="table-row" key={item.username}>
                      <span>{item.name}</span>
                      <span>{item.username}</span>
                      <strong>{item.role}</strong>
                    </div>
                  ))}
                </div>

                <div className="admin-table">
                  <h3>Auditoría básica</h3>
                  <div className="table-row">
                    <span>Inicio de sesión</span>
                    <span>Validación de usuario y rol</span>
                    <strong>Activo</strong>
                  </div>
                  <div className="table-row">
                    <span>Creación de encuestas</span>
                    <span>Registro de título, preguntas y autor</span>
                    <strong>Activo</strong>
                  </div>
                  <div className="table-row">
                    <span>Exportación de datos</span>
                    <span>Descarga de resultados en CSV</span>
                    <strong>Activo</strong>
                  </div>
                </div>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

function Metric({ title, value }) {
  return (
    <article className="metric">
      <h2>{value}</h2>
      <p>{title}</p>
    </article>
  );
}

function getPageTitle(view) {
  const titles = {
    auth: "Acceso al sistema",
    surveys: "Gestión de encuestas",
    responses: "Registro de respuestas",
    analytics: "Resultados y métricas",
    admin: "Panel administrativo",
  };

  return titles[view];
}

function getPageDescription(view) {
  const descriptions = {
    auth: "Ingreso seguro con usuarios y roles de prueba.",
    surveys: "Creación y publicación de microencuestas.",
    responses: "Captura de respuestas de usuarios.",
    analytics: "Análisis visual y exportación de datos.",
    admin: "Supervisión general del prototipo.",
  };

  return descriptions[view];
}

export default App;