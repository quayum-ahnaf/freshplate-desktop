import 'dart:io';
import 'dart:typed_data';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';
import 'api.dart';

String bdt(dynamic n) => 'BDT ${((n as num?)??0).toStringAsFixed(2)}';
Future<Uint8List> receiptPdf(J order,{bool label=false}) async {
  final pdf=pw.Document();
  final id='${order['id']}';
  final bill=map(order['bill']);
  // PDF default font is Latin; avoid unsupported glyphs in variable names.
  String latin(dynamic s)=>s.toString().replaceAll(RegExp(r'[^\x20-\x7E]'),' ');
  final lines=maps(order['lines']);
  pdf.addPage(pw.MultiPage(pageFormat:PdfPageFormat.a5,margin:const pw.EdgeInsets.all(22),build:(_)=>[
    pw.Text('FreshPlate',style:pw.TextStyle(fontSize:24,fontWeight:pw.FontWeight.bold)),pw.Text(label?'BAG LABEL':'ORDER RECEIPT'),pw.SizedBox(height:8),pw.Text(id,style:pw.TextStyle(fontSize:15,fontWeight:pw.FontWeight.bold)),pw.Text('${order['payment']} | ${order['stage']}'),pw.Text(latin(order['name'])),pw.Text(DateTime.fromMillisecondsSinceEpoch((order['created'] as num).toInt()).toLocal().toString().split('.').first),pw.SizedBox(height:10),pw.Center(child:pw.BarcodeWidget(data:id,barcode:pw.Barcode.qrCode(),width:100,height:100)),pw.SizedBox(height:12),
    if(label) pw.Text('${lines.length} product lines | Counter 2') else ...[
      for(final l in lines) pw.Padding(padding:const pw.EdgeInsets.symmetric(vertical:3),child:pw.Row(mainAxisAlignment:pw.MainAxisAlignment.spaceBetween,children:[pw.Expanded(child:pw.Text('${latin(l['name'])} x ${l['buy']} ${l['unit']}')),pw.Text(bdt(l['total']))])),pw.Divider(),
      for(final k in ['subtotal','disc','vat','service','delivery','total']) pw.Row(mainAxisAlignment:pw.MainAxisAlignment.spaceBetween,children:[pw.Text(k=='disc'?'Discount':k.toUpperCase()),pw.Text(bdt(bill[k]))]),pw.SizedBox(height:12),pw.Text(order['payment']=='Paid'?'Payment received':'Pay at cashier. Keep this code.'),pw.Text(order['mode']=='delivery'?'Delivery order':'Pickup at Counter 2')],
  ]));return pdf.save();
}
Future<bool> printOrder(J o,{bool label=false}) async {final bytes=await receiptPdf(o,label:label);return Printing.layoutPdf(name:'FreshPlate-${o['id']}',onLayout:(_)=>bytes);}
Future<String> saveReceipt(J o,String path,{bool label=false}) async {final dir=Directory('$path${Platform.pathSeparator}Receipts');await dir.create(recursive:true);final f=File('${dir.path}${Platform.pathSeparator}${o['id']}${label?'-label':''}.pdf');await f.writeAsBytes(await receiptPdf(o,label:label));return f.path;}
