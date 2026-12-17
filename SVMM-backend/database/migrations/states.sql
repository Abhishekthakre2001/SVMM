-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Host: vvm-prod.cluster-cdumceoo6y00.ap-south-1.rds.amazonaws.com:3306
-- Generation Time: Dec 17, 2026 at 05:28 AM
-- Server version: 8.0.42
-- PHP Version: 8.4.8

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `vvmprod`
--

-- --------------------------------------------------------

--
-- Table structure for table `states`
--

CREATE TABLE `states` (
  `id` bigint UNSIGNED NOT NULL,
  `country_id` bigint UNSIGNED DEFAULT NULL,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `zone_id` bigint UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `states`
--

INSERT INTO `states` (`id`, `country_id`, `name`, `description`, `code`, `image`, `is_active`, `created_at`, `updated_at`, `zone_id`) VALUES
(1, 1, 'Andaman Nicobar', 'Andaman and Nicobar Island', 'AN', 'states/andaman_nikobar.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 7),
(2, 1, 'Andhra Pradesh', 'Andhra Pradesh', 'AP', 'states/andhra_pradesh.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 3),
(3, 1, 'Arunachal Pradesh', 'Arunachal Pradesh', 'AR', 'states/arunachal pradesh.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 9),
(4, 1, 'Assam', 'Assam', 'AS', 'states/aasam.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 9),
(5, 1, 'Bihar', 'Bihar', 'BR', 'states/bihar.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 1),
(6, 1, 'Chandigarh', 'Chandigarh', 'CH', 'states/chandigarh.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 12),
(7, 1, 'Chhattisgarh', 'Chhattisgarh', 'CG', 'states/chattisgarh.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 4),
(8, 1, 'Dadra-Nagar', 'Dadra and Nagar Haveli', 'DN', 'states/Dadra and Nagar Haveli.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 5),
(9, 1, 'Daman-Diu', 'Daman and Diu', 'DD', 'states/Daman and Diu.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 5),
(10, 1, 'Delhi', 'Delhi', 'DL', 'states/delhi.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 12),
(11, 1, 'Goa', 'Goa', 'GA', 'states/goa.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 5),
(12, 1, 'Gujarat', 'Gujarat', 'GJ', 'states/gujrat.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 5),
(13, 1, 'Haryana', 'Haryana', 'HR', 'states/haryana.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 12),
(14, 1, 'Himachal Pradesh', 'Himachal Pradesh', 'HP', 'states/Himachal_Pradesh.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 11),
(15, 1, 'Jammu-Kashmir', 'Jammu and Kashmir', 'JK', 'states/jk.jpg', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 11),
(16, 1, 'Jharkhand', 'Jharkhand', 'JH', 'states/jharkhand.jpg', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 1),
(17, 1, 'Karnataka', 'Karnataka', 'KA', 'states/karnataka.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 2),
(18, 1, 'Kerala', 'Kerala', 'KL', 'states/Kerala.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 2),
(19, 1, 'Lakshadweep', 'Lakshadweep', 'LD', 'states/lakshdwep.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 2),
(20, 1, 'Madhya Pradesh', 'Madhya Pradesh', 'MP', 'states/madhyapradesh.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 4),
(21, 1, 'Maharashtra', 'Maharashtra', 'MH', 'states/maha.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 5),
(22, 1, 'Manipur', 'Manipur', 'MN', 'states/manipur.jpg', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 9),
(23, 1, 'Meghalaya', 'Meghalaya', 'ML', 'states/meghalaya.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 9),
(24, 1, 'Mizoram', 'Mizoram', 'MZ', 'states/mizoram.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 9),
(25, 1, 'Nagaland', 'Nagaland', 'NL', 'states/nagaland.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 9),
(26, 1, 'Odisha', 'Odisha', 'OD', 'states/Odisha.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 7),
(27, 1, 'Puducherry', 'Puducherry', 'PY', 'states/puducherry.jpg', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 2),
(28, 1, 'Punjab', 'Punjab', 'PB', 'states/punjab.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 12),
(29, 1, 'Rajasthan', 'Rajasthan', 'RJ', 'states/rajasthan.jpg', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 10),
(30, 1, 'Sikkim', 'Sikkim', 'SK', 'states/sikkim.jpg', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 9),
(31, 1, 'Tamil Nadu', 'Tamil Nadu', 'TN', 'states/tamil-nadu.jpg', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 2),
(32, 1, 'Telangana', 'Telangana', 'TS', 'states/telangana.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 3),
(33, 1, 'Tripura', 'Tripura', 'TR', 'states/tripura.jpg', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 9),
(34, 1, 'Uttar Pradesh', 'Uttar Pradesh', 'UP', 'states/uttarpradesh.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 8),
(35, 1, 'Uttarakhand', 'Uttarakhand', 'UK', 'states/uttarakhand.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 6),
(36, 1, 'West Bengal', 'West Bengal', 'WB', 'states/west_bengal.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 7),
(37, 1, 'Ladakh', 'Ladakh', 'LA', 'states/ladakh.png', 1, '2025-03-29 11:35:19', '2025-03-29 11:35:19', 11),
(38, 2, 'UAE', 'United Arab Emirates', 'ARE', '', 1, '2025-08-22 18:02:27', '2025-08-22 18:02:27', 13),
(39, 6, 'Bahrain', 'Bahrain', 'BHR', '', 1, '2025-08-22 18:02:27', '2025-08-22 18:02:27', 13),
(40, 7, 'Kuwait', 'Kuwait', 'KWT', '', 1, '2025-08-22 18:02:27', '2025-08-22 18:02:27', 13),
(41, 3, 'Oman', 'Oman', 'OMN', '', 1, '2025-08-22 18:02:27', '2025-08-22 18:02:27', 13),
(42, 4, 'Qatar', 'Qatar', 'QAT', '', 1, '2025-08-22 18:02:27', '2025-08-22 18:02:27', 13),
(43, 5, 'Saudi Arabia', 'Saudi Arabia', 'SAU', '', 1, '2025-08-22 18:02:27', '2025-08-22 18:02:27', 13);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `states`
--
ALTER TABLE `states`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `states_name_unique` (`name`),
  ADD KEY `states_zone_id_foreign` (`zone_id`),
  ADD KEY `states_country_id_foreign` (`country_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `states`
--
ALTER TABLE `states`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `states`
--
ALTER TABLE `states`
  ADD CONSTRAINT `states_country_id_foreign` FOREIGN KEY (`country_id`) REFERENCES `countries` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `states_zone_id_foreign` FOREIGN KEY (`zone_id`) REFERENCES `zones` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
