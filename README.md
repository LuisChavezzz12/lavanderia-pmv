# PMV · Pedidos de lavandería (versión 0.2.0)

Proyecto académico de Integradora, UTHH, grupo B, bina 15. **Solo datos ficticios.**

## Recorrido
1. Buscar un pedido por folio (aviso si no existe o el formato es incorrecto).
2. Registrar un pedido: el folio se genera y el estado inicial es Recibido.
3. Actualizar estado y ubicación, o marcar como Listo.
4. Entregar: exige estado Listo, folio de la bolsa, folio del comprobante y casilla de comprobación.
5. Pruebas: sesiones con códigos (S01, P01), bitácora descargable en CSV y reinicio de datos.

## Qué hace el software y qué hace el equipo
| Software | Manual (personal o equipo) |
|---|---|
| Genera folios, guarda pedidos y estados | Etiquetar bolsa y comprobante con el folio |
| Bloquea entregas si no está Listo o los folios capturados no coinciden | Comparar físicamente bolsa y comprobante |
| Registra acciones y errores en la bitácora | Anotar ayuda dada, tiempos, consentimiento y comentarios |
| Restaura los pedidos iniciales (datos de demostración) | Preparar la sesión y respaldar el CSV |

## Arquitectura
Navegador → Next.js (páginas y acciones de servidor) → Supabase (PostgreSQL).
La clave secreta solo existe en el servidor. Las tablas tienen RLS sin políticas: el navegador no puede consultarlas.

## Publicar
1. **Supabase:** crear un proyecto. En *SQL Editor*, pegar y ejecutar `supabase/schema.sql`.
2. Copiar la URL del proyecto y la clave secreta (*Project Settings > API Keys*).
3. **GitHub:** crear un repositorio privado y subir esta carpeta.
4. **Vercel:** *Add New > Project*, importar el repositorio y definir las variables
   `SUPABASE_URL`, `SUPABASE_SECRET_KEY` y `ACCESS_CODE` (un código que ustedes inventen).
5. Desplegar. Si cambian variables, volver a desplegar.
6. Abrir el enlace en una ventana privada y seguir la ruta de demostración.

## Ejecutar en una computadora (Node.js 22 o superior)
    npm install
    cp .env.example .env.local     # opcional: sin Supabase usa datos temporales en memoria
    npm run dev                    # http://localhost:3000
    npm test                       # pruebas de reglas
    npm run build

## Ruta de demostración
1. Entrar con el código. En *Pruebas*, restaurar los pedidos iniciales e iniciar S01 / P01.
2. Buscar `L099`: aparece «Folio no encontrado».
3. Buscar `L024`: Doblado, Mesa 2, revisión pendiente.
4. *Nuevo*: registrar L026 (Cliente de prueba, Lavado y secado, 4 kg, $100, ubicación Recepción 1,
   instrucción «Separar prenda delicada»).
5. En L024, actualizar a Listo y Estante A2.
6. *Iniciar entrega*: escribir `L025` como bolsa (se rechaza) y después `L024` en ambos campos.
7. En *Pruebas*, terminar la sesión y descargar el CSV.

## Límites conocidos
- Un solo código de acceso compartido; no hay cuentas ni roles por persona ni límite de intentos.
- Un solo establecimiento. Sin cobros, reportes, avisos ni funcionamiento sin conexión.
- La app compara folios escritos; no puede comprobar la bolsa física.
- La bitácora no mide la ayuda del facilitador: eso se anota en la ficha manual.
- Los códigos S01/P01 se guardan en el navegador que opera la prueba.

## Historial de versiones
- **0.2.0:** interfaz más limpia (se quitaron de la pantalla los avisos sobre datos de demostración),
  página de Pruebas reorganizada, corrección de formularios al abrir desde la red local y
  bitácora sin permiso de edición ni borrado para el servidor. Las reglas de pedidos no cambiaron.
- **0.1.0:** primera versión del ciclo completo.

## Uso de IA
Claude (Anthropic) generó la primera versión del código y sus pruebas automatizadas a partir del alcance
y la tecnología elegidos por la bina. **Completar:** revisiones, cambios y comprobaciones hechos por el equipo.
