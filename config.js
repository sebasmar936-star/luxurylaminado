// ====== CONFIGURACIÓN DE LA TIENDA (edita solo esto) ======
window.TIENDA = {
  nombre: "Luxury Laminado 18K",
  // Número de WhatsApp Business con código de país, solo dígitos. Ej: 573001234567
  whatsapp: "573164916732",
  horario: "Todos los días, 9:00 a.m. a 5:00 p.m.",
  // Pago anticipado
  nequi: "",                 // número Nequi para mostrar al cliente (opcional)
  mercadoPago: true,         // se envía link de Mercado Pago por WhatsApp con el valor exacto
  // Reglas comerciales (deben coincidir con armar_catalogo.py)
  cajaRegalo: 9900,          // adicional opcional por pedido
  descuentoDosPiezas: 15000, // descuento del pedido con 2 piezas
  descuentoTresPiezas: 30000,// descuento del pedido con 3 o más piezas
  // Días hábiles de entrega estimados (despacho + transportadora)
  entregaMin: 2,
  entregaMax: 6,
  // Garantía: 30 días (decisión del dueño, 23-dic-2026; el proveedor cubre solo 10) por cambio de color
  garantia: "30 días desde que la recibes, por defecto de fábrica o cambio de color",
  // Videos cortos (img/videos/<id>.mp4 + .jpg) que salen en la página de producto.
  // Son videos ilustrativos hechos con Flow a partir de la foto real de la joya.
  videos: {
    "2325635": "Así se ve puesto",
    "2375151": "Así se ve puesta",
    "2334816": "Así se ve de cerca",
    "2292076": "Así se ven de cerca",
    "2372476": "Así se ven puestas",
  },
};
