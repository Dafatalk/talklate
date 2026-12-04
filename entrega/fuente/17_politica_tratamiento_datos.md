# 17. Politica de tratamiento de datos personales - TalkLate

**Version:** 1.0 (29/10/2026)

TalkLate guarda datos que identifican a las personas y, sobre todo, guarda lo que se dicen en sus conversaciones. Por eso escribimos esta politica siguiendo la Ley 1581 de 2012 de Colombia. La misma ley nos llevo a varias decisiones del producto: el consentimiento obligatorio al registrarse, la edad minima y la historia HU0026 para eliminar la cuenta. La version 1.0 es del 29/10; el 12/11 actualizamos el punto 5 (tratamiento por terceros) cuando la traduccion paso a Google Vertex AI y la voz a ElevenLabs, porque desde entonces el texto de los mensajes sale hacia esos servicios.

La app muestra un resumen en la pantalla "Tratamiento de datos" y pide aceptar la politica al registrarse. El texto completo es este:

1. **Responsables:** Julian David Diaz Medina y Diego Alejandro Franco Atehortua, autores de TalkLate (proyecto academico). Contacto: dafa123.daf@gmail.com.
2. **Datos que se recogen:** nombre, apellido, correo, fecha de nacimiento y el contenido de las conversaciones (mensajes originales y traducidos). La voz grabada se usa solo para transcribirla y estimar la entonacion; no se guarda.
3. **Finalidad:** crear y proteger la cuenta, traducir los mensajes, guardar el historial y mejorar la calidad de las traducciones con los reportes que la persona envie. Los datos no se venden ni se usan para publicidad.
4. **Edad minima:** 13 anos.
5. **Tratamiento por terceros:** la transcripcion de la voz (Whisper) se hace en el servidor de TalkLate y el audio original no sale de el. Para traducir, el texto del mensaje se envia a Google Cloud (Vertex AI), que lo procesa con el modelo Claude de Anthropic. Para generar la voz de la traduccion, el texto ya traducido se envia a ElevenLabs y, como respaldo, a Microsoft Azure u OpenAI. Ademas, TalkLate estima si quien habla tiene una voz masculina o femenina a partir de su tono de voz, solo para elegir una voz de salida adecuada; ese dato se guarda con el mensaje y se borra con la cuenta.
6. **Seguridad:** contrasenas con hash, mensajes cifrados, acceso solo del dueno, sesiones que vencen y registros sin datos personales.
7. **Derechos del titular:** conocer, actualizar, rectificar y suprimir sus datos, y revocar la autorizacion. Desde la app puede borrar conversaciones y eliminar su cuenta con todos sus datos; para lo demas, escribir al contacto.
8. **Vigencia:** mientras la cuenta exista.
