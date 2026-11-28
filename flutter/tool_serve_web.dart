// Dev-only static server for reviewing `flutter build web` output.
import 'dart:io';
Future<void> main(List<String> args) async {
  final root = Directory(args.isNotEmpty ? args[0] : 'build/web');
  final port = int.parse(Platform.environment['PORT'] ?? '4180');
  final server = await HttpServer.bind(InternetAddress.loopbackIPv4, port);
  stdout.writeln('Serving ${root.path} on http://127.0.0.1:$port');
  const types = {'html':'text/html','js':'application/javascript','mjs':'application/javascript','json':'application/json','wasm':'application/wasm','css':'text/css','png':'image/png','webp':'image/webp','svg':'image/svg+xml','mp3':'audio/mpeg','ttf':'font/ttf','otf':'font/otf','ico':'image/x-icon'};
  await for (final req in server) {
    var path = Uri.decodeComponent(req.uri.path);
    if (path.endsWith('/')) path += 'index.html';
    final file = File('${root.path}$path');
    if (path.contains('..') || !await file.exists()) { req.response.statusCode = 404; await req.response.close(); continue; }
    req.response.headers.contentType = ContentType.parse(types[path.split('.').last] ?? 'application/octet-stream');
    await req.response.addStream(file.openRead());
    await req.response.close();
  }
}
