//package net.springboot.studio3_photo.services.Impl;
//
//import lombok.RequiredArgsConstructor;
//import net.springboot.studio3_photo.dao.entities.Receipt;
//import net.springboot.studio3_photo.dao.entities.User;
//import net.springboot.studio3_photo.dao.repository.ReceiptRepository;
//import net.springboot.studio3_photo.dao.repository.UserRepository;
//import net.springboot.studio3_photo.services.interfaces.IReceiptService;
//import org.springframework.stereotype.Service;
//
//import java.util.List;
//
//@Service
//@RequiredArgsConstructor
//public class ReceiptService implements IReceiptService {
//
//    private final ReceiptRepository receiptRepository;
//    private final UserRepository userRepository;
//
//    @Override
//    public Receipt createReceipt(Long userId, Double total, Double advance) {
//        User user = userRepository.findById(userId)
//                .orElseThrow(() -> new RuntimeException("Client introuvable"));
//
//        Receipt receipt = new Receipt();
//        receipt.setUser(user);
//        receipt.setTotalPrice(total);
//        receipt.setAdvance(advance);
//        receipt.setRest(total - advance);
//
//        return receiptRepository.save(receipt);
//    }
//
//    @Override
//    public List<Receipt> getByUser(Long userId) {
//        return receiptRepository.findByUserId(userId);
//    }
//}
