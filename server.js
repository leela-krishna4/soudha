'use strict';
const http = require('http');
const app = require('./lib/app');
http.createServer(app.handle).listen(app.PORT, app.banner);
