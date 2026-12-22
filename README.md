---
titulo: "GitStatus Helper"
slug: "gitstatus-helper"
date: "2026-12-15"
status: "completado"

roles:
  - Software Developer

categorias:
  - Software Tool

technologies:
  - Python
  - FastAPI
  - React
  - Render

destacado: false

descripcion-corta: >
  Herramienta que automatiza la generación de comandos de Git para agregar o retirar archivos del área de preparación (*staging area*). 
  Permite pegar una lista de archivos obtenida mediante `git status` o cargar un archivo de texto con dicha información, 
  seleccionar la operación deseada (`git add` o `git restore --staged`) y definir cuántos archivos se incluirán en cada comando para 
  facilitar su ejecución.

demo-url: "https://githubstatushelper-front.onrender.com/"
repositorio-url: "https://github.com/Nan07dv/GitHubStatusHelper"
---

# GitStatus Helper

## Descripción

Automatiza la generación de comandos de Git para agregar o retirar archivos del área de preparación (*staging area*). 
Permite pegar una lista de archivos obtenida mediante `git status` o cargar un archivo de texto con dicha información, 
seleccionar la operación deseada (`git add` o `git restore --staged`) y definir cuántos archivos se incluirán en cada comando para 
facilitar su ejecución.

## Problema y Objectivo

**Problema:**

Durante la actualización y mantenimiento de un sistema en el que trabajé, surgió la necesidad de preparar manualmente más de mil archivos para diferentes operaciones de Git. Esto ocurrio debido a la necesidad de evitar que información sensible fuera incluida en el repositorio. Además, varios de los cambios se realizaron en distintas ramas, ocasiondo que, al integrarlos en la rama principal algunos archivos necesarios no quedaran incluidos al ejecutar `git add .`. 

La selección manual de tantos archivos resultaba un proceso repetitivo y poco práctico, especialmente al tener que construir múltiples comandos para agregar o retirar los archivos del área de preparación.

**Objectivo:**

Desarrollar una herramienta que simplifique la generación de comandos de Git a partir de la información proporcionada por el comando `git status`. De esta manera, el usuario puede seleccionar los archivos que necesita procesar, elegir entre `git add` y `git restore --staged`, y agruparlos en comandos con una cantidad configurable de archivos, evitando tener que escribir o copiar cada ruta individualmente.

## Features

- Construir comandos `git add` o `git restore --staged` a partir de una lista de archivos.
- Construye el comando a partir de texto pegado directamente en la aplicación o un archivo subido con dicha información.
- Permite elegir la cantidad de archivos a agregar o restaurar por comando.
- Permite copiar uno o varios comandos a la vez.

## Implementación Técnica

La herramienta fue desarrollada utilizando Python y cuenta con una interfaz que permite al usuario proporcionar la información de los archivos obtenida mediante `git status`.

El procesamiento se divide en las siguientes etapas:

1. **Entrada de información:** El usuario puede pegar directamente el contenido de `git status` o cargar un archivo de texto que contenga la lista de archivos.
2. **Procesamiento de archivos:** Se analiza la información recibida para identificar y extraer las rutas de los archivos que pueden utilizarse en los comandos. Solo se toman en cuenta aquellas lineas que contengan información sobre el cambio que se realizo sobre el archivo, es decir, que contengan las palabras clave `deleted`, `modified` o `new file`.
3. **Configuración de operaciones:** El usuario selecciona la operación que desea realizar (`git add` o `git restore --staged`) y establece la cantidad máxima de archivos que se incluirán en cada comando.
4. **Generación de comandos:** Las rutas identificadas se agrupan de acuerdo con la cantidad configurada y se construyen los comandos correspondientes.
5. **Presentación de resultados:** Los comandos generados se muestran al usuario para que pueda copiarlos y ejecutarlos desde su terminal.

### Arquitectura

La aplicación usa una arquitectura cliente-servidor que separa la interfaz de usuario del procesamiento de la información.

- **Frontend:** *(React + Vite)* Recibe la salida de git status (archivo .txt o texto pegado), permite configurar la operación y la cantidad de archivos por comando, y muestra los comandos generados con opción de copiarlos.
- **Backend:** *(Python + FastAPI)* Valida la petición, procesa las rutas de los archivos y genera los comandos Git agrupados en fragmentos.
- **Comunicación:** *(HTTP + JSON)* El frontend envía una solicitud POST al endpoint de la API y el backend responde con los comandos generados.

### Tecnología

| Tecnología | Proposito |
|---|---|
| Python | Procesamiento de cadenas y generación de comandos. |
| FastAPI | Comunicación con el Backend|
| React | Interfaz de Usuario |

## Mejoras a Futuro

- Agregar una breve descripción de el funcionamiento de los comandos.
- Agregar más operaciones con archivos propias de git, como `git rm`, `git mv` u otras.

## Screenshots

![Captura de pantalla](./Source/img/GitStatusHelper-Demo.png)

## Desarrollo

- **Idea y Backend:** Nancy Elena del Valle Vera.
- **Frontend:** Kiro

## Links

- **Live Demo:** [Despliegue en Render](https://githubstatushelper-front.onrender.com/)
- **Codigo Fuente:** [Repositorio de GitHub](https://github.com/Nan07dv/GitHubStatusHelper)