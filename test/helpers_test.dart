import 'package:flutter_test/flutter_test.dart';
import 'package:freshplate_desktop/api.dart';
void main(){test('currency and date utilities',(){expect(money(10.25),'৳10.25');expect(day(DateTime(2026,1,9)),'2026-01-09');expect(qty(1500,'g'),'1.50 kg');});}
