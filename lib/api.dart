import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';

typedef J = Map<String, dynamic>;
J map(dynamic x) => Map<String, dynamic>.from(x as Map);
List<J> maps(dynamic x) => (x as List? ?? []).map(map).toList();
String money(dynamic x) => '৳${((x as num?) ?? 0).toStringAsFixed(2)}';
String qty(dynamic q, dynamic u) => (q is num && q >= 1000 && (u == 'g' || u == 'ml')) ? '${(q / 1000).toStringAsFixed(2)} ${u == 'g' ? 'kg' : 'L'}' : '$q $u';
String day(DateTime d) => '${d.year.toString().padLeft(4,'0')}-${d.month.toString().padLeft(2,'0')}-${d.day.toString().padLeft(2,'0')}';

class ApiError implements Exception {const ApiError(this.status,this.message);final int status;final String message;@override String toString()=>message;}

class ShopApi {
  final HttpClient client = HttpClient()..connectionTimeout = const Duration(seconds: 5);
  String base = 'http://127.0.0.1:8080';
  String? cookie;
  J? session;
  String dataPath = '';
  bool remote = false;
  Future<dynamic> request(String path, [J? body, bool scoped = true]) async {
    final scope = session?['scope'];
    final uri = Uri.parse('$base$path${scoped && scope != null ? '?scope=${Uri.encodeQueryComponent(scope.toString())}' : ''}');
    final req = await (body == null ? client.getUrl(uri) : client.postUrl(uri)).timeout(const Duration(seconds: 10));
    req.headers.set(HttpHeaders.acceptHeader, 'application/json');
    if (cookie != null) req.headers.set(HttpHeaders.cookieHeader, cookie!);
    if (body != null) {req.headers.contentType = ContentType.json; req.write(jsonEncode(body));}
    final res = await req.close().timeout(const Duration(seconds: 30));
    for (final c in res.cookies) {if (c.name == 'fp_session') cookie = '${c.name}=${c.value}';}
    final data = jsonDecode(await utf8.decoder.bind(res).join());
    if (res.statusCode >= 400) throw ApiError(res.statusCode,(data is Map ? data['error'] : 'Request failed (${res.statusCode})').toString());
    return data;
  }
  Future<J> start() async {
    final env = Platform.environment;
    final fallback = '${env['LOCALAPPDATA'] ?? Directory.current.path}${Platform.pathSeparator}FreshPlate';
    dataPath = Platform.isWindows && Directory(r'D:\').existsSync() ? r'D:\FreshPlate' : fallback;
    // Override via per-user config even on machines without D:.
    final configDir = Directory('$fallback${Platform.pathSeparator}Config');
    await configDir.create(recursive: true);
    final configFile = File('${configDir.path}${Platform.pathSeparator}desktop.json');
    if (!await configFile.exists()) await configFile.writeAsString(const JsonEncoder.withIndent('  ').convert({'gatewayUrl':base,'dataPath':dataPath,'firebase':false,'projectId':'','webApiKey':'','serviceAccountPath':'','host':'127.0.0.1','port':8080}));
    final config = map(jsonDecode(await configFile.readAsString()));
    base = (config['gatewayUrl'] ?? base).toString().replaceFirst(RegExp(r'/$'),'');
    dataPath = (config['dataPath'] ?? dataPath).toString();
    remote = !['127.0.0.1','localhost'].contains(Uri.parse(base).host);
    try {final c=map(await request('/api/config',null,false));if(c['desktop']!=true)throw const ApiError(409,'Port is occupied by a non-desktop FreshPlate gateway. Stop it first.');return c;} on ApiError {rethrow;} catch (_) {if (remote) rethrow;}
    final root = File(Platform.resolvedExecutable).parent.path;
    final separator = Platform.pathSeparator;
    final bundled = '$root${separator}gateway';
    final dev = '${Directory.current.path}${separator}gateway';
    final gateway = Directory(bundled).existsSync() ? bundled : dev;
    final server = '$gateway${separator}server';
    final node = File('$gateway${separator}node.exe').existsSync() ? '$gateway${separator}node.exe' : 'node';
    final dbDir = Directory('$dataPath${separator}Database'); await dbDir.create(recursive:true);
    for(final d in ['Receipts','Backups','Config']) {await Directory('$dataPath$separator$d').create(recursive:true);}
    final cloud = config['firebase'] == true;
    if (cloud && !File('${config['serviceAccountPath']}').existsSync()) throw Exception('Set a valid serviceAccountPath in desktop.json.');
    final processEnv = <String,String>{'FP_DESKTOP':'1','FP_MEMORY':'0','FP_FIREBASE':cloud?'1':'0','FP_DB':'${dbDir.path}${separator}freshplate.db','HOST':'${config['host']??'127.0.0.1'}','PORT':'${config['port']??8080}','FIREBASE_PROJECT_ID':'${config['projectId']??''}','FIREBASE_WEB_API_KEY':'${config['webApiKey']??''}','GOOGLE_APPLICATION_CREDENTIALS':'${config['serviceAccountPath']??''}'};
    await Process.start(node,['$server${separator}server.cjs'],workingDirectory:server,environment:processEnv,mode:ProcessStartMode.detached,runInShell:false);
    for(var i=0;i<30;i++){await Future<void>.delayed(const Duration(milliseconds:500));try{final c=map(await request('/api/config',null,false));if(c['desktop']!=true)throw const ApiError(409,'Wrong gateway');return c;}catch(e){debugPrint('Waiting for gateway: $e');}}
    throw Exception('Gateway could not start. Check Node, configuration and port. Config: ${configFile.path}');
  }
  Future<void> login(String user,String password) async {session=map(await request('/api/login',{'email':user,'password':password},false));}
  Future<void> guest() async {session=map(await request('/api/kiosk',{},false));}
  Future<void> logout() async {try{await request('/api/logout',{},false);}finally{session=null;cookie=null;}}
  Future<J> state() async => map(await request('/api/state'));
  Future<dynamic> action(J b) => request('/api/action',b);
  Future<dynamic> desktop(J b) => request('/api/desktop',b);
}
