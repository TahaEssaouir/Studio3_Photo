//package net.springboot.studio3_photo.web;
//
//import lombok.RequiredArgsConstructor;
//import net.springboot.studio3_photo.dao.entities.Receipt;
//import net.springboot.studio3_photo.services.interfaces.IReceiptService;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//
//@RestController
//@RequestMapping("/receipts")
//@RequiredArgsConstructor
//@CrossOrigin(origins = "*")
//public class ReceiptController {
//
//    private final IReceiptService receiptService;
//
//    @PostMapping("/add/{userId}")
//    public ResponseEntity<Receipt> addReceipt(
//            @PathVariable Long userId,
//            @RequestParam Double total,
//            @RequestParam Double advance
//    ) {
//        return ResponseEntity.ok(receiptService.createReceipt(userId, total, advance));
//    }
//
//    @GetMapping("/user/{userId}")
//    public ResponseEntity<List<Receipt>> getReceiptsByUser(@PathVariable Long userId) {
//        return ResponseEntity.ok(receiptService.getByUser(userId));
//    }
//}
