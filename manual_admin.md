# 📘 Manual de Administrador - Proveeduría Lincoln (Versión 2.0)

**Usuario Admin:** `PACIC`
**Contraseña:** (La que hayas definido).

---

## 👥 1. Gestión de Vendedores (Nuevo en V2)
Ahora tienes control total sobre quién entra a la App desde tu propio celular.

### **Crear un Nuevo Vendedor**
1.  En la pantalla principal, entra a **"EQUIPO"**.
2.  Toca el botón **"+" (Azul)**.
3.  Completa:
    *   **Nombre**: Ej. `Juan Perez`.
    *   **Usuario (ID)**: El sistema lo pone en mayúsculas automáticamente (ej. `JUANP`).
    *   **Contraseña**: Define una clave inicial (ej. `1234`).
    *   **Rol**: Vendedor (Solo vende) o Admin (Control total).
4.  Toca **"GUARDAR"**.

### **Cambiar Contraseña (Reset)**
Si alguien olvida su clave:
1.  Ve a **"EQUIPO"** y busca al vendedor.
2.  Toca el botón **"Editar" (Lápiz)** o la **Llave**.
3.  Escribe la nueva clave y guarda.

---

## 🏷️ 2. Consultar Precios (Nuevo)
Ahora puedes ver la lista de precios completa sin tener que simular un pedido.

1.  En la pantalla principal, toca el botón **"PRECIOS"**.
2.  Usa el buscador para encontrar cualquier producto por nombre o código.
3.  Verás el **Stock** actual y paso el **Precio Unitario**.
    *   *Nota: Esta vista no permite vender, solo consultar.*

---

## 🔄 3. Sincronización (Excel <-> App)
La App V2 es "Híbrida":
*   **Pedidos**: Se guardan al instante. No necesitas sincronizar nada para que se guarden.
*   **Productos y Clientes**: Si cambias precios en el Excel de Google:
    1.  Abre la App.
    2.  Toca el botón de **"Sincronizar"** (Flechas rojas en el inicio).
    3.  Esto descargará las novedades del Excel a tu celular.

---

## 📋 4. Historial y PDFs
Puedes revisar ventas pasadas:
1.  Ve a **"HISTORIAL"**.
2.  Verás tus pedidos y los de tus vendedores.
3.  Toca un pedido para ver el detalle o reenviar el **Comprobante PDF**.

---

## 🚨 Solución de Problemas Rápidos

**"La lista de usuarios está vacía"**
*   Entra a EQUIPO y toca el enlace **(Actualizar)** arriba del título. Esto fuerza una recarga desde la base de datos.

**"No aparecen los precios nuevos"**
*   Ve al Inicio y toca el botón de Sincronizar (Flechas). Asegúrate de que el script en el Excel se haya ejecutado (generalmente es automático cada hora).

**"Error de Conexión / Incompatible"**
*   Asegúrate de tener la **Versión 2.0.1** instalada.
