
# INSTITUTO TECNOLÓGICO SUPERIOR PARTICULAR SUDAMERICANO

## Tecnología Superior en Desarrollo de Software

**Autor:** Marcelo Josue Albán Guzmán  
**Asignatura:** Tendencias tecnologicas 
**Práctica:** Semana 9  
**Tema:** Despliegue de una aplicación Fullstack utilizando Docker y Docker Compose  
**Periodo académico:** 2026-2027  
**Ciudad:** Cuenca, Ecuador  

---

## 1. Introducción

El desarrollo de aplicaciones Fullstack requiere la integración de diferentes componentes tecnológicos, entre ellos la interfaz de usuario, la lógica de negocio y el almacenamiento de información. La configuración individual de estos componentes puede generar dificultades relacionadas con la compatibilidad, las dependencias y la comunicación entre servicios.

Docker permite solucionar estas dificultades mediante la creación de contenedores que proporcionan entornos aislados y reproducibles. Asimismo, Docker Compose facilita la configuración, administración y ejecución simultánea de múltiples servicios mediante un único archivo de configuración.

En la presente práctica se desarrolla una aplicación web orientada a la gestión de productos, utilizando React, Vite y TypeScript para el frontend, Node.js y Express para el backend, PostgreSQL como sistema gestor de base de datos y pgAdmin como herramienta de administración.

Adicionalmente, se implementan redes personalizadas, volúmenes persistentes, variables de entorno y configuraciones multi-stage, con la finalidad de automatizar el despliegue de la aplicación y optimizar los recursos utilizados durante su ejecución.

## 2. Objetivo general

Automatizar el despliegue de una aplicación Fullstack mediante Docker y Docker Compose, integrando el frontend, backend, PostgreSQL y pgAdmin dentro de un entorno local.

## 3. Objetivos específicos

- Desarrollar una aplicación web que permita realizar operaciones CRUD sobre una tabla de productos.
- Implementar una API REST utilizando Node.js, Express y TypeScript.
- Configurar PostgreSQL y pgAdmin mediante contenedores Docker.
- Implementar redes personalizadas para establecer la comunicación entre los servicios.
- Configurar volúmenes persistentes para garantizar la conservación de la información.
- Gestionar las credenciales mediante variables de entorno.
- Aplicar construcciones multi-stage para optimizar las imágenes del frontend y backend.
- Verificar el funcionamiento de la aplicación mediante pruebas en localhost.

## 4. Desarrollo de la práctica

### 4.1. Estructura del proyecto

Como primera actividad, se organizó el proyecto mediante una arquitectura que separa los componentes del frontend, backend y base de datos en directorios independientes.

El directorio `backend` contiene la lógica de negocio, los endpoints de la API REST y la configuración de conexión con PostgreSQL. El directorio `frontend` almacena los componentes de la interfaz de usuario y la configuración del servidor Nginx.

Por otro lado, el directorio `db` contiene el script SQL encargado de inicializar la base de datos. En el directorio principal se encuentran los archivos necesarios para automatizar el despliegue mediante Docker Compose.

Esta organización facilita el mantenimiento, la identificación de responsabilidades y la construcción independiente de las imágenes Docker.

![Estructura del proyecto](imagenes/figura1.png)

**Figura 1.** Estructura de directorios y archivos del proyecto Fullstack.

**Fuente:** Elaboración propia.

### 4.2. Configuración de variables de entorno

Para gestionar las credenciales y los parámetros de configuración de los servicios, se implementó un archivo `.env`.

Este archivo permite centralizar información relacionada con el nombre de la base de datos, usuario, contraseña y puertos utilizados por los diferentes servicios.

También se incorporó un archivo `.env.example`, que proporciona una plantilla de configuración sin exponer información confidencial.

Mediante el archivo `.gitignore` se excluye el archivo `.env` del repositorio, evitando la publicación accidental de credenciales.

Esta práctica permite modificar la configuración de la aplicación sin necesidad de alterar directamente su código fuente.

![Configuración de variables de entorno](imagenes/figura2.png)

**Figura 2.** Configuración de las variables de entorno mediante el archivo `.env.example`.

**Fuente:** Elaboración propia.

### 4.3. Configuración e inicialización de PostgreSQL

Para el almacenamiento de la información se utilizó PostgreSQL, mediante la imagen oficial `postgres:16-alpine`.

La configuración del servicio incluye un volumen denominado `postgres_data`, encargado de conservar los registros almacenados independientemente del ciclo de vida del contenedor.

Adicionalmente, se implementó el archivo `db/init.sql`, que se monta dentro del directorio `/docker-entrypoint-initdb.d/` del contenedor.

Este mecanismo permite ejecutar automáticamente las instrucciones SQL durante la primera inicialización de la base de datos, siempre que el directorio de datos se encuentre vacío.

La tabla `productos` contiene los siguientes campos:

| Campo | Descripción |
| --- | --- |
| id | Identificador único del producto. |
| nombre | Nombre del producto registrado. |
| descripcion | Información descriptiva del producto. |
| precio | Valor económico del producto. |
| stock | Cantidad disponible. |
| creado_en | Fecha de creación del registro. |

La inicialización automática permite disponer de una estructura de almacenamiento preparada para recibir las operaciones realizadas desde el backend.

![Inicialización de PostgreSQL](imagenes/figura3.png)

**Figura 3.** Script SQL utilizado para la creación e inicialización de la tabla productos.

**Fuente:** Elaboración propia.

### 4.4. Configuración y conexión de pgAdmin

Para facilitar la administración de PostgreSQL se incorporó pgAdmin, utilizando la imagen `dpage/pgadmin4:latest`.

El servicio se encuentra configurado para permitir el acceso mediante la siguiente dirección:

http://localhost:5050

La conexión entre pgAdmin y PostgreSQL se realiza mediante la red interna de Docker Compose, utilizando el nombre del servicio `postgres` como dirección del servidor y el puerto interno 5432.

También se configuró el volumen `pgadmin_data`, destinado a conservar la configuración de los servidores registrados en la herramienta.

Mediante pgAdmin es posible consultar la estructura de la base de datos, visualizar los registros almacenados y ejecutar instrucciones SQL.

![Conexión de PostgreSQL con pgAdmin](imagenes/figura4.png)

**Figura 4.** Conexión con PostgreSQL y visualización de la tabla productos mediante pgAdmin.

**Fuente:** Elaboración propia.

### 4.5. Desarrollo del backend

El backend de la aplicación se desarrolló utilizando Node.js, Express y TypeScript.

Para establecer la conexión con PostgreSQL se utilizó la biblioteca `pg`, que permite ejecutar consultas SQL desde la aplicación.

La lógica del backend se encuentra principalmente en los archivos `backend/src/index.ts` y `backend/src/db.ts`.

Se implementó una API REST que permite realizar operaciones de creación, consulta, actualización y eliminación de productos.

Los endpoints disponibles son los siguientes:

| Método | Endpoint | Funcionalidad |
| --- | --- | --- |
| GET | /api/health | Verificar el estado de la API y su conexión con PostgreSQL. |
| GET | /api/productos | Consultar todos los productos. |
| GET | /api/productos/:id | Consultar un producto específico. |
| POST | /api/productos | Registrar un nuevo producto. |
| PUT | /api/productos/:id | Actualizar un producto existente. |
| DELETE | /api/productos/:id | Eliminar un producto. |

La aplicación incorpora validaciones para controlar los datos recibidos, incluyendo la comprobación del nombre del producto y valores no negativos para el precio y stock.

El backend se encuentra configurado para utilizar el puerto 3000.

![Desarrollo del backend](imagenes/figura5.png)

**Figura 5.** Implementación de los endpoints REST para la gestión de productos.

**Fuente:** Elaboración propia.

### 4.6. Desarrollo del frontend

La interfaz de usuario se desarrolló utilizando React, Vite y TypeScript.

El frontend permite interactuar con las funcionalidades proporcionadas por la API REST mediante una interfaz gráfica orientada a la gestión de productos.

Entre las funcionalidades implementadas se encuentran:

- Visualización de los productos registrados.
- Registro de nuevos productos.
- Edición de la información existente.
- Eliminación de productos.
- Presentación de información relacionada con precios y disponibilidad.

Para el despliegue de la interfaz se utilizó Nginx, encargado de servir los archivos estáticos generados durante la compilación del proyecto.

Además, mediante el archivo `nginx.conf` se configuró un proxy inverso que redirige las solicitudes realizadas a `/api/` hacia el servicio backend.

Esta configuración permite acceder a la interfaz y a las funcionalidades de la API desde un mismo origen.

La aplicación web se encuentra configurada en:

http://localhost:8080

![Interfaz web del frontend](imagenes/figura6.png)

**Figura 6.** Interfaz gráfica de la aplicación Fullstack para la gestión de productos.

**Fuente:** Elaboración propia.

### 4.7. Construcción de la imagen Docker del backend

Para empaquetar el backend se creó un archivo `Dockerfile` dentro de su directorio correspondiente.

Se utilizó la imagen base `node:20-alpine`, debido a que proporciona un entorno ligero para la ejecución de aplicaciones Node.js.

La construcción se divide en dos etapas:

**Primera etapa: compilación**

En esta etapa se instalan las dependencias necesarias para el desarrollo y se realiza la compilación del código TypeScript mediante el comando `npm run build`.

Como resultado, se generan los archivos JavaScript dentro del directorio `dist`.

**Segunda etapa: producción**

En esta etapa se instalan únicamente las dependencias necesarias para la ejecución de la aplicación y se copian los archivos compilados desde la etapa anterior.

De esta manera, se evita incorporar herramientas de compilación y dependencias de desarrollo innecesarias en la imagen final.

También se implementó un archivo `.dockerignore` para excluir directorios y archivos que no deben formar parte del contexto de construcción.

![Dockerfile multi-stage del backend](imagenes/figura7.png)

**Figura 7.** Configuración del Dockerfile multi-stage utilizado para construir la imagen del backend.

**Fuente:** Elaboración propia.

### 4.8. Construcción de la imagen Docker del frontend

Para el despliegue del frontend se implementó un Dockerfile con una configuración multi-stage.

La primera etapa utiliza la imagen `node:20-alpine`, encargada de instalar las dependencias y ejecutar el proceso de compilación de Vite.

Durante esta etapa se generan los archivos estáticos necesarios para el funcionamiento de la interfaz.

La segunda etapa utiliza la imagen `nginx:alpine`, en la cual se copian los archivos compilados al directorio `/usr/share/nginx/html`.

Adicionalmente, se incorpora el archivo de configuración de Nginx para establecer la comunicación con el backend mediante el proxy inverso.

Esta separación permite que la imagen final del frontend no requiera Node.js ni las herramientas utilizadas durante el desarrollo.

![Dockerfile multi-stage del frontend](imagenes/figura8.png)

**Figura 8.** Configuración del Dockerfile multi-stage para el despliegue del frontend mediante Nginx.

**Fuente:** Elaboración propia.

### 4.9. Configuración de Docker Compose

Para automatizar el despliegue de la aplicación se implementó el archivo `docker-compose.yml`.

Este archivo permite definir los servicios, imágenes, variables de entorno, redes, volúmenes y dependencias necesarias para el funcionamiento de la arquitectura Fullstack.

Los servicios configurados son:

| Servicio | Tecnología | Puerto |
| --- | --- | --- |
| postgres | PostgreSQL | 5432 interno |
| pgadmin | pgAdmin | 5050 |
| backend | Node.js y Express | 3000 |
| frontend | React y Nginx | 8080 |

#### Configuración de la red

Se implementó una red personalizada denominada `app_network`, utilizando el controlador `bridge`.

Esta red permite establecer la comunicación interna entre los contenedores mediante sus respectivos nombres de servicio, evitando la necesidad de utilizar direcciones IP fijas.

#### Configuración de volúmenes

Se definieron los siguientes volúmenes persistentes:

- `postgres_data`: almacena la información de PostgreSQL.
- `pgadmin_data`: conserva la configuración de pgAdmin.

#### Configuración de dependencias

Se incorporaron mecanismos de comprobación de estado conocidos como healthchecks.

PostgreSQL utiliza `pg_isready` para comprobar su disponibilidad, mientras que el backend utiliza su endpoint de salud para verificar el funcionamiento de la API.

La configuración `depends_on`, junto con la condición `service_healthy`, permite controlar el orden de arranque de los servicios dependientes.

![Configuración de Docker Compose](imagenes/figura9.png)

**Figura 9.** Configuración de los servicios, redes, volúmenes y dependencias mediante Docker Compose.

**Fuente:** Elaboración propia.

### 4.10. Construcción y ejecución de los contenedores

Una vez configurados los archivos necesarios, se utiliza Docker Compose para construir las imágenes y levantar los servicios de manera automatizada.

El comando utilizado para realizar este procedimiento es:

```bash
docker compose up -d --build
```

La opción `--build` permite construir las imágenes antes de iniciar los contenedores, mientras que `-d` ejecuta los servicios en segundo plano.

Para verificar el estado de los contenedores se utiliza:

```bash
docker compose ps
```

Adicionalmente, es posible consultar los registros generados por los servicios mediante:

```bash
docker compose logs
```

Las direcciones configuradas para acceder a los servicios son:

| Servicio | Dirección |
| --- | --- |
| Frontend | http://localhost:8080 |
| Backend | http://localhost:3000/api/productos |
| Estado de la API | http://localhost:3000/api/health |
| pgAdmin | http://localhost:5050 |

La comprobación de estos servicios permite determinar si la arquitectura se encuentra operativa dentro del entorno local.

![Contenedores en ejecución](imagenes/figura10.png)

**Figura 10.** Estado de los contenedores correspondientes a la aplicación Fullstack.

**Fuente:** Elaboración propia.

### 4.11. Pruebas de funcionamiento del CRUD

Para verificar la comunicación entre el frontend, backend y PostgreSQL, se plantean pruebas funcionales sobre las operaciones CRUD implementadas.

Estas pruebas permiten comprobar que las solicitudes realizadas desde la interfaz de usuario son procesadas por el backend y reflejadas correctamente en la base de datos.

#### 4.11.1. Creación y consulta de productos

La primera prueba consiste en registrar un nuevo producto mediante el formulario disponible en la interfaz web.

Para ello, se ingresan los datos correspondientes al nombre, descripción, precio y cantidad disponible.

El frontend envía una solicitud HTTP de tipo POST hacia la API REST, encargada de validar y almacenar la información en PostgreSQL.

Posteriormente, mediante una solicitud GET, se comprueba que el producto registrado aparece dentro del listado de la aplicación.

![Creación y consulta de productos](imagenes/figura11.png)

**Figura 11.** Registro de un nuevo producto y visualización de la información en la interfaz web.

**Fuente:** Elaboración propia.

#### 4.11.2. Actualización de productos

La segunda prueba consiste en seleccionar un producto existente y modificar uno o varios de sus atributos.

La interfaz envía una solicitud HTTP de tipo PUT hacia el backend, indicando el identificador del producto y los nuevos valores.

El backend procesa la solicitud y actualiza el registro correspondiente en PostgreSQL.

La comprobación consiste en verificar que los cambios se reflejen correctamente en el listado de productos.

![Actualización de productos](imagenes/figura12.png)

**Figura 12.** Modificación de la información de un producto mediante la aplicación web.

**Fuente:** Elaboración propia.

#### 4.11.3. Eliminación de productos

La tercera prueba consiste en seleccionar un producto registrado y ejecutar la opción de eliminación.

El frontend realiza una solicitud HTTP de tipo DELETE hacia el backend, utilizando el identificador correspondiente.

La API procesa la solicitud y elimina el registro de PostgreSQL.

Finalmente, se comprueba que el producto eliminado ya no aparezca dentro del listado de la aplicación.

![Eliminación de productos](imagenes/figura13.png)

**Figura 13.** Eliminación de un producto mediante las funcionalidades CRUD de la aplicación.

**Fuente:** Elaboración propia.

### 4.12. Verificación de persistencia de datos

Una de las características importantes de Docker es la posibilidad de conservar información mediante volúmenes persistentes.

Para comprobar esta característica, se registra un producto de prueba y posteriormente se detienen los servicios mediante el siguiente comando:

```bash
docker compose down
```

Después, se levantan nuevamente los contenedores:

```bash
docker compose up -d
```

Durante este procedimiento no se utiliza la opción `-v`, debido a que esta eliminaría los volúmenes asociados al proyecto.

Una vez iniciados nuevamente los servicios, se consulta la información desde la aplicación web o pgAdmin.

El resultado esperado consiste en comprobar que los registros almacenados antes de detener los contenedores permanezcan disponibles gracias al volumen `postgres_data`.

![Persistencia de datos](imagenes/figura14.png)

**Figura 14.** Verificación de la conservación de los registros después de detener y recrear los contenedores.

**Fuente:** Elaboración propia.

## 5. Investigación sobre configuraciones multi-stage

### 5.1. Definición de multi-stage builds

Las construcciones multi-stage constituyen una técnica proporcionada por Docker que permite utilizar múltiples etapas dentro de un mismo Dockerfile.

Cada etapa puede utilizar una imagen base diferente y realizar tareas específicas, como la instalación de dependencias, compilación del código fuente o preparación del entorno de producción.

Mediante la instrucción `COPY --from` es posible transferir únicamente los archivos necesarios desde una etapa hacia otra.

Esto permite separar los recursos utilizados durante el desarrollo de aquellos requeridos durante la ejecución de la aplicación.

### 5.2. Diferencias entre single-stage y multi-stage

| Característica | Single-stage | Multi-stage |
| --- | --- | --- |
| Etapas de construcción | Una etapa | Dos o más etapas |
| Dependencias de desarrollo | Pueden permanecer en la imagen | Pueden excluirse de la imagen final |
| Herramientas de compilación | Pueden permanecer instaladas | Se mantienen en la etapa de compilación |
| Tamaño de la imagen | Generalmente mayor | Potencialmente menor |
| Seguridad | Mayor cantidad de componentes innecesarios | Menor superficie de exposición |
| Optimización | Limitada | Mayor control sobre el contenido final |

### 5.3. Aplicación de multi-stage en el proyecto

En el backend se utiliza una primera etapa para instalar las dependencias y compilar TypeScript.

Posteriormente, se utiliza una segunda etapa que contiene únicamente los archivos compilados y las dependencias necesarias para ejecutar la API.

En el frontend se utiliza una etapa basada en Node.js para generar los archivos estáticos de React y Vite.

La etapa final utiliza Nginx, evitando incorporar el entorno completo de Node.js dentro de la imagen de producción.

Esta configuración permite optimizar el contenido de las imágenes y establecer una separación entre los procesos de compilación y ejecución.

### 5.4. Comparación del tamaño de las imágenes

Para evaluar la optimización obtenida mediante multi-stage, se plantea construir una imagen convencional del backend y compararla con la imagen optimizada.

Ambas construcciones deben utilizar la misma versión del código fuente y una imagen base equivalente para obtener una comparación representativa.

Una vez construidas las imágenes, se utiliza el siguiente comando para consultar sus tamaños:

```bash
docker images
```

Los resultados obtenidos se registran en la siguiente tabla:

| Tipo de imagen | Tamaño obtenido |
| --- | --- |
| Backend single-stage | Pendiente de medición |
| Backend multi-stage | Pendiente de medición |
| Reducción obtenida | Pendiente de cálculo |
| Porcentaje de reducción | Pendiente de cálculo |

El porcentaje de reducción se calcula mediante la siguiente expresión:

Reducción (%) = ((Tamaño inicial - Tamaño optimizado) / Tamaño inicial) × 100

Esta comparación permitirá determinar cuantitativamente el beneficio obtenido mediante la separación de las etapas de compilación y producción.

![Comparación del tamaño de las imágenes](imagenes/figura15.png)

**Figura 15.** Comparación del tamaño de las imágenes Docker construidas mediante single-stage y multi-stage.

**Fuente:** Elaboración propia.

## 6. Resultados

Como resultado del desarrollo de la práctica, se implementó una arquitectura Fullstack compuesta por cuatro servicios independientes, configurados para trabajar de manera conjunta mediante Docker Compose.

Se desarrolló una API REST orientada a la gestión de productos y una interfaz gráfica que permite interactuar con las funcionalidades del backend.

Asimismo, se incorporaron mecanismos de comunicación interna mediante redes personalizadas, almacenamiento persistente mediante volúmenes y gestión de credenciales mediante variables de entorno.

La implementación de Dockerfiles multi-stage permite separar las etapas de compilación y ejecución tanto del frontend como del backend.

Para documentar los resultados de ejecución se establece la siguiente matriz de verificación:

| Prueba realizada | Resultado esperado | Estado |
| --- | --- | --- |
| Construcción de imágenes | Imágenes generadas correctamente | Pendiente |
| Ejecución de contenedores | Cuatro servicios operativos | Pendiente |
| Conexión con PostgreSQL | Comunicación establecida | Pendiente |
| Acceso a pgAdmin | Panel de administración disponible | Pendiente |
| Acceso al frontend | Interfaz disponible en localhost | Pendiente |
| Creación de productos | Registro almacenado correctamente | Pendiente |
| Consulta de productos | Información recuperada correctamente | Pendiente |
| Actualización de productos | Cambios almacenados correctamente | Pendiente |
| Eliminación de productos | Registro eliminado correctamente | Pendiente |
| Persistencia de datos | Registros conservados | Pendiente |
| Optimización multi-stage | Comparación de tamaños realizada | Pendiente |

Los estados de esta matriz deberán actualizarse de acuerdo con las evidencias obtenidas durante la ejecución de las pruebas.

## 7. Conclusiones

- Docker Compose facilita la configuración y administración de aplicaciones Fullstack mediante la definición de múltiples servicios dentro de un único archivo, reduciendo la complejidad del proceso de despliegue.

- La separación del frontend, backend y base de datos en contenedores independientes permite establecer una arquitectura organizada, modular y fácil de mantener.

- Las redes personalizadas de Docker permiten establecer la comunicación entre los servicios mediante sus nombres, evitando depender de direcciones IP configuradas manualmente.

- Los volúmenes persistentes constituyen un mecanismo fundamental para conservar la información almacenada en PostgreSQL independientemente del ciclo de vida de los contenedores.

- La utilización de variables de entorno permite separar las credenciales y parámetros de configuración del código fuente, facilitando la administración de los servicios.

- La técnica multi-stage permite excluir herramientas y dependencias innecesarias de las imágenes finales, contribuyendo a la optimización del despliegue y al aprovechamiento de los recursos disponibles.

- El desarrollo de esta práctica permite fortalecer los conocimientos relacionados con la contenerización, integración de servicios, automatización y despliegue de aplicaciones Fullstack.

## 8. Referencias bibliográficas

- Docker Inc. (s. f.). *Docker documentation*. https://docs.docker.com/

- Docker Inc. (s. f.). *Docker Compose*. https://docs.docker.com/compose/

- Docker Inc. (s. f.). *Multi-stage builds*. https://docs.docker.com/build/building/multi-stage/

- Docker Inc. (s. f.). *Volumes*. https://docs.docker.com/engine/storage/volumes/

- Docker Inc. (s. f.). *Networking*. https://docs.docker.com/engine/network/

- PostgreSQL Global Development Group. (s. f.). *PostgreSQL documentation*. https://www.postgresql.org/docs/

- pgAdmin Development Team. (s. f.). *pgAdmin documentation*. https://www.pgadmin.org/docs/

- NGINX. (s. f.). *NGINX reverse proxy*. https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/

- Express. (s. f.). *Express web framework*. https://expressjs.com/

- React. (s. f.). *React documentation*. https://react.dev/

- Vite. (s. f.). *Vite documentation*. https://vite.dev/guide/
