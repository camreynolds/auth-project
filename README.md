# auth-project
Este projecto explora todo el ciclo de autenticación de un usuario.

## Rate limiting

Las rutas de autenticación usan limitadores por dirección IP: `signup`, `login`,
`verify-email` y las solicitudes de recuperación/reenvío de correo tienen límites
específicos; `logout` y `reset-password` usan `authLimiter` como límite base.
Los límites usan almacenamiento en memoria, por lo que despliegues con varias
instancias deben configurar un almacenamiento compartido. Si la aplicación está
detrás de un proxy inverso, configura `trust proxy` de forma acorde al entorno.
