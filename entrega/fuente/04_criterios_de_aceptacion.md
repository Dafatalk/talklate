# 4. Criterios de aceptación - TalkLate

Con los criterios de aceptación decidimos cuándo una historia está terminada. Los escribimos junto con las historias, en la hoja Entregables de `anexos/Mapa_de_Impacto.xlsx`, y cada uno se puede comprobar en la app o en las pruebas automáticas de `backend/test`. Usamos el formato Dado / Cuando / Entonces cuando hay una situación de por medio, y una frase corta cuando el criterio es una regla simple, como un largo máximo o una edad mínima.

Algunos criterios cambiaron a medida que cambiaba el producto. Los de HU0001 y HU0004 hablaban de dictar con el teclado del celular y de escuchar la voz del dispositivo; en noviembre los pusimos al día con lo que hace la app hoy: grabar el mensaje, transcribirlo con Whisper en el servidor y reproducir la traducción con la voz de ElevenLabs, dejando la voz del celular como respaldo. El criterio 5 de HU0015 y toda HU0026 salen de la Ley 1581 de 2012: el consentimiento al registrarse y el derecho a borrar la cuenta.

## Traducción de mensajes

### HU0001 Ingresar mi mensaje hablando
1. Dado que abro una conversación, entonces veo la burbuja de voz; cuando la toco y hablo, la burbuja muestra que escucha y, al terminar de hablar (1.5 s de silencio o un segundo toque), el mensaje se transcribe y se envía por el canal Voz.
2. Se detecta la entonación del mensaje por las palabras y por la voz (volumen, variación y velocidad), y queda registrada en el mensaje.
3. Cuando el micrófono no está permitido, la grabación es muy corta o no se entiende el audio, entonces veo un aviso claro y puedo escribir el mensaje desde el modo chat.

### HU0002 Ingresar mi mensaje escribiendo
1. Dado que estoy en una conversación, cuando escribo un mensaje y lo envío, entonces aparecen mi mensaje original y su traducción.
2. No se puede enviar un mensaje vacío ni de más de 5000 caracteres.

### HU0003 Traducir mi mensaje al idioma destino en tiempo real
1. Dado un mensaje con un modismo (ej. 'Hay que ponerse las pilas con el trabajo'), cuando lo envío, entonces la traducción usa el equivalente cultural en la región destino ('We need to get cracking on the work') y no una versión literal.
2. Cuando se adaptó un modismo, entonces puedo ver una nota cultural que lo explica; si quedaron palabras sin traducir, la traducción se marca como aproximada.
3. Cuando el servicio no puede traducir, entonces veo un mensaje de error en vez de un resultado vacío.

### HU0004 Escuchar el mensaje traducido
1. Dado un mensaje traducido, cuando toco 'Escuchar', entonces se reproduce con una voz natural del idioma y país destino.
2. La voz replica la emoción detectada (enojo, alegría, preocupación, amabilidad o formalidad) y la velocidad con que habló la persona.
3. Si el motor de voz natural no está disponible, la traducción se escucha igual con la voz del celular.

### HU0005 Recibir la traducción por el mismo canal que usé
1. Dado que envié el mensaje por voz, entonces la traducción se reproduce sola y también queda escrita.
2. Dado que envié el mensaje por texto, entonces la traducción solo se muestra escrita.

## Gestión de conversaciones

### HU0006 Seleccionar el idioma y la región destino
1. Dado que creo una conversación, cuando elijo un idioma de destino, entonces solo veo las regiones válidas para ese idioma.
2. No puedo empezar la conversación si falta el idioma o la región destino.

### HU0007 Reconocer el idioma origen
1. Dado que no elegí mi idioma, cuando envío mi primer mensaje, entonces el sistema lo reconoce y lo muestra en el encabezado de la conversación.
2. Una vez reconocido, el idioma de origen no cambia en esa conversación.
3. Cuando el mensaje es muy corto para reconocer el idioma, entonces se me pide escribir un poco más.

### HU0008 Crear una conversación
1. Cuando creo una conversación sin nombre, entonces se llama 'Nueva Conversación'.
2. La conversación creada aparece en el menú lateral y en el historial.

### HU0009 Configurar los parámetros una sola vez
1. Dado que ya elegí idioma y región destino al crear la conversación, entonces los mensajes siguientes no me piden configurar nada.
2. El destino de la conversación se mantiene mientras la uso.

### HU0010 Mantener el hilo continuo
1. Cuando envío varios mensajes seguidos, entonces cada uno se traduce y queda en el mismo hilo, en orden.
2. Cuando reabro la conversación más tarde, entonces veo todos los mensajes anteriores.

### HU0011 Consultar mi historial
1. Cuando abro el historial, entonces veo mis conversaciones con su nombre, idiomas, número de mensajes y último mensaje, las más recientes primero.
2. Puedo buscar una conversación por su nombre.
3. Solo veo mis propias conversaciones.

### HU0012 Abrir una conversación anterior
1. Cuando toco una conversación del historial, entonces veo sus mensajes originales y traducidos en orden.
2. No puedo abrir la conversación de otra persona.

### HU0013 Renombrar una conversación
1. Cuando cambio el nombre, entonces debe tener entre 3 y 80 caracteres, sin caracteres especiales ni palabras ofensivas; si no, veo el motivo.
2. El nombre nuevo se ve en el encabezado, el menú y el historial.

### HU0014 Eliminar una conversación
1. Cuando elijo eliminar, entonces la app me pide confirmar y me avisa que no se puede deshacer.
2. Al confirmar, la conversación se borra con sus mensajes y reportes.

## Cuenta de usuario

### HU0015 Registrarme en la aplicación
1. Cuando me registro con datos válidos, entonces la cuenta se crea y entro a la app.
2. La contraseña debe tener 8 o más caracteres, una mayúscula, un número y un símbolo; el correo debe tener formato válido.
3. Debo tener 13 años o más; si no, veo 'debes tener al menos 13 años'.
4. Si el correo ya está registrado, veo un aviso para iniciar sesión.
5. Debo aceptar la política de tratamiento de datos (Ley 1581 de 2012); si no, no se crea la cuenta.

### HU0016 Iniciar sesión
1. Con correo y contraseña correctos entro a la app; con datos incorrectos veo 'Usuario o contraseña incorrectos'.
2. Después de varios intentos fallidos seguidos, el acceso se bloquea unos minutos.
3. Al cerrar y abrir la app sigo con la sesión iniciada.

### HU0017 Recuperar mi contraseña
1. Cuando pido recuperar la contraseña con un correo registrado, entonces recibo un código de 6 dígitos que vence en 15 minutos.
2. Con un código correcto y una contraseña nueva que cumpla las reglas, la contraseña cambia; el código solo sirve una vez.
3. Con un código incorrecto o vencido veo que debo pedir uno nuevo.
4. Si el correo no está registrado, veo que no hay una cuenta asociada.

### HU0018 Cerrar sesión
1. Cuando cierro sesión, entonces vuelvo a la pantalla de bienvenida.
2. El acceso anterior deja de funcionar aunque alguien lo conserve.

### HU0026 Eliminar mi cuenta
1. Dado que estoy en mi perfil, cuando elijo eliminar mi cuenta, entonces la app me pide mi contraseña y me avisa que no se puede deshacer.
2. Al confirmar, se borran mi cuenta, mis conversaciones, mis mensajes y mis reportes, y vuelvo a la pantalla de bienvenida.
3. Con una contraseña incorrecta la cuenta no se elimina.

## Participación del interlocutor

### HU0019 Recibir el mensaje traducido
1. Dado que la otra persona responde (se elige 'Otra persona' y se le pasa el celular), entonces su mensaje se traduce a mi idioma y se muestra a la izquierda, junto a su original.
2. La otra persona no necesita instalar la app ni crear una cuenta.

### HU0020 Responder en mi idioma
1. Cuando la otra persona escribe en su propio idioma, entonces su respuesta se traduce al idioma de la conversación.
2. Para responder ya debe haberse reconocido mi idioma con mi primer mensaje.

## Reportes

### HU0021 Reportar una mala traducción
1. Cuando reporto una traducción con un motivo de 3 a 500 caracteres, entonces el reporte se guarda y el mensaje queda marcado como 'Reportado'.
2. Solo puedo reportar una vez la misma traducción y solo las de mis conversaciones.

### HU0022 Revisar los reportes de mala traducción
1. Dado que soy administrador, cuando abro los reportes, entonces veo el original, la traducción, el motivo y la sugerencia, y puedo filtrar por abiertos, revisados o descartados.
2. Puedo marcar un reporte como revisado o descartado.
3. Un cliente que no es administrador no puede ver ni cambiar reportes.

## Administración de idiomas y regiones

### HU0023 Consultar los idiomas disponibles
1. Cuando abro la configuración de una conversación, entonces veo solo los idiomas activos con sus regiones.
2. Los idiomas desactivados no aparecen en la lista.

### HU0024 Agregar un idioma o una región
1. Dado que soy administrador, cuando agrego un idioma, entonces necesita un nombre único y un código de 2 a 5 letras, y queda desactivado hasta que lo active.
2. Una región no puede repetirse dentro del mismo país; si el país no existe, debo indicar su código de 2 letras.
3. Un cliente que no es administrador no puede agregar idiomas ni regiones.

### HU0025 Activar o desactivar un idioma o una región
1. Cuando activo un idioma, entonces aparece en el catálogo para crear conversaciones; cuando lo desactivo, deja de aparecer.
2. Las conversaciones ya creadas no se ven afectadas.
