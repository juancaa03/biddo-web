// Servicios simulados para las pruebas e2e: Supabase (REST) en :4010 y un buzón SMTP en :4025.
//  - Supabase: GET /_log | /_reset | /_fail?on=1 (todas las peticiones REST pasan a dar 500).
//    Un email que empiece por "dup" devuelve 409 (duplicado); por "fail", 500.
//  - SMTP: guarda los correos recibidos; GET /_mail los lista.
import http from 'node:http'
import net from 'node:net'

const log = []
const mails = []
let failAll = false

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost')
    res.setHeader('content-type', 'application/json')
    if (url.pathname === '/_log') return res.end(JSON.stringify(log))
    if (url.pathname === '/_mail') return res.end(JSON.stringify(mails))
    if (url.pathname === '/_reset') {
      log.length = 0
      mails.length = 0
      failAll = false
      return res.end('"ok"')
    }
    if (url.pathname === '/_fail') {
      failAll = url.searchParams.get('on') === '1'
      return res.end('"ok"')
    }
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      const json = body ? JSON.parse(body) : null
      log.push({
        method: req.method,
        url: req.url,
        apikey: req.headers.apikey,
        auth: req.headers.authorization,
        body: json,
      })
      const email = json?.email ?? ''
      if (failAll || email.startsWith('fail')) {
        res.statusCode = 500
        return res.end('boom')
      }
      // Simula que falta la columna tender_url (migración sin ejecutar).
      if (email.startsWith('nocol') && (json?.tender_url || json?.phone)) {
        res.statusCode = 400
        return res.end('{"code":"PGRST204"}')
      }
      if (email.startsWith('dup')) {
        res.statusCode = 409
        return res.end('{"code":"23505"}')
      }
      res.statusCode = req.method === 'GET' ? 200 : 201
      res.end(req.method === 'GET' ? '[]' : '')
    })
  })
  .listen(4010)

net
  .createServer((sock) => {
    let inData = false
    let message = ''
    sock.write('220 mock ESMTP\r\n')
    sock.on('data', (chunk) => {
      if (inData) {
        message += chunk.toString()
        if (message.endsWith('\r\n.\r\n')) {
          inData = false
          // Un aviso de "Nueva solicitud" para smtpfail@… es rechazado (prueba: la solicitud se guarda igual).
          if (/Subject: Nueva solicitud biddo: smtpfail@/.test(message)) {
            sock.write('554 rejected\r\n')
            return
          }
          mails.push(message)
          sock.write('250 OK\r\n')
        }
        return
      }
      for (const line of chunk.toString().split('\r\n').filter(Boolean)) {
        const cmd = line.slice(0, 4).toUpperCase()
        if (cmd === 'DATA') {
          inData = true
          message = ''
          sock.write('354 go ahead\r\n')
        } else if (cmd === 'QUIT') {
          sock.write('221 bye\r\n')
          sock.end()
        } else {
          sock.write('250 OK\r\n')
        }
      }
    })
    sock.on('error', () => {})
  })
  .listen(4025)
