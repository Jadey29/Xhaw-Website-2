import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert, Image, Linking, Pressable, PressableStateCallbackType } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { sixMonthCourses, sixWeekCourses } from '../data/courses';
import { RootStackParamList } from '../types/navigation';
import Icon from 'react-native-vector-icons/FontAwesome';

type CourseSelectionScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CourseSelection'>;
type PressableState = { pressed: boolean; hovered?: boolean };

const CourseSelectionScreen: React.FC = () => {
  const navigation = useNavigation<CourseSelectionScreenNavigationProp>();
  const [hoveredLink, setHoveredLink] = useState<keyof RootStackParamList | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [total, setTotal] = useState(0);

  const activeRoute = 'CourseSelection';

  const navLinks: { name: keyof RootStackParamList, label: string }[] = [
    { name: 'Home', label: 'Home' },
    { name: 'SixMonthCourses', label: 'Six-Month Courses' },
    { name: 'SixWeekCourses', label: 'Six-Week Courses' },
    { name: 'AboutScreen', label: 'About Us' },
    { name: 'MeetTheTeam', label: 'Meet the Team' },
    { name: 'CourseSelection', label: 'Course Selection' },
    { name: 'Contact', label: 'Contact Us' },
  ];

  const handleNavigation = (screen: keyof RootStackParamList) => {
    navigation.navigate(screen);
  };

  const handleLogin = () => {
    setShowDropdown(false);
    navigation.navigate('Login' as keyof RootStackParamList);
  };

  const handleSignup = () => {
    setShowDropdown(false);
    navigation.navigate('Signup' as keyof RootStackParamList);
  };

  const openLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
  };

  const toggleCourseSelection = (courseId: string, price: number, isSelected: boolean) => {
    if (isSelected) {
      setSelectedCourses(selectedCourses.filter(id => id !== courseId));
      setTotal(total - price);
    } else {
      setSelectedCourses([...selectedCourses, courseId]);
      setTotal(total + price);
    }
  };

  const handleCalculate = () => {
    if (!name || !phone || !email) {
      Alert.alert('Error', 'Please fill in all your personal information before calculating fees.');
      return;
    }

    if (selectedCourses.length === 0) {
      Alert.alert('Error', 'Please select at least one course.');
      return;
    }

    const count = selectedCourses.length;
    let discount = 0;
    if (count === 2) discount = 0.05;
    else if (count === 3) discount = 0.1;
    else if (count > 3) discount = 0.15;

    const subtotal = total;
    const discountAmount = subtotal * discount;
    const discountedSubtotal = subtotal - discountAmount;
    const vatAmount = discountedSubtotal * 0.15;
    const finalTotal = discountedSubtotal + vatAmount;

    const allCourses = [...sixMonthCourses, ...sixWeekCourses];
    const detailedSelectedCourses = selectedCourses.map(id => {
      const course = allCourses.find(c => c.id === id);
      return { id: course!.id, name: course!.title, price: course!.price };
    });

    navigation.navigate('FeeCalculationResults', {
      personalInfo: { name, phone, email },
      selectedCourses: detailedSelectedCourses,
      subtotal,
      discount,
      discountAmount,
      discountedSubtotal,
      vatAmount,
      total: finalTotal,
    });
  };

  const handleEnroll = () => {
    if (selectedCourses.length === 0) {
      Alert.alert('Error', 'Please select at least one course before enrolling.');
      return;
    }

    Alert.alert('Enrollment', 'Enrollment functionality would be implemented here. This would typically redirect to a payment gateway or enrollment form.');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.topBarText}>
          <Icon name="phone" size={16} /> +27 11 123 4567 | <Icon name="envelope" size={16} /> info@empoweringthenation.org.za
        </Text>
        {/* Dropdown Menu for Login/Signup */}
        <View style={styles.dropdownContainer}>
          <TouchableOpacity 
            onPress={() => setShowDropdown(!showDropdown)}
            style={styles.dropdownTrigger}
          >
            <Icon name="bars" size={20} color="#fff" />
            <Icon name={showDropdown ? "caret-up" : "caret-down"} size={16} color="#fff" style={styles.dropdownCaret} />
          </TouchableOpacity>
          {showDropdown && (
            <View style={styles.dropdownMenu}>
              <TouchableOpacity 
                style={styles.dropdownItem}
                onPress={handleLogin}
              >
                <Text style={styles.dropdownItemText}>Login</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.dropdownItem}
                onPress={handleSignup}
              >
                <Text style={styles.dropdownItemText}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Image source={require('../assets/images/LOGO.png')} style={styles.logo} />
          <Text style={styles.orgName}>Empowering the Nation</Text>
        </View>
        <View style={styles.navMenu}>
          {navLinks.map((link) => {
            const isActive = activeRoute === link.name;
            const isHovered = hoveredLink === link.name;
            return (
              <Pressable
                key={link.name}
                onPress={() => handleNavigation(link.name)}
                onHoverIn={() => setHoveredLink(link.name)}
                onHoverOut={() => setHoveredLink(null)}
                style={[styles.navLinkContainer, (isActive || isHovered) && styles.navLinkHoverActive]}
              >
                <Text style={[styles.navLink, (isActive || isHovered) && styles.navLinkTextHoverActive]}>{link.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Breadcrumb */}
      <View style={styles.breadcrumb}>
        <View style={styles.breadcrumbContainer}>
          <TouchableOpacity onPress={() => handleNavigation('Home')}>
            <Text style={styles.breadcrumbLink}>Home</Text>
          </TouchableOpacity>
          <Text style={styles.breadcrumbSeparator}> &gt; </Text>
          <Text style={styles.breadcrumbCurrent}>Course Selection</Text>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Course Selection & Fee Calculator</Text>
        <Text style={styles.introText}>
          Select your desired courses below to calculate your total fees. Discounts are automatically applied for multiple courses.
        </Text>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* Discount Information Section - MOVED TO TOP */}
          <View style={styles.discountSection}>
            <Text style={styles.discountSectionTitle}>Discount Information</Text>
            <Text style={styles.discountText}>
              We offer discounts for multiple course enrollments to make our programs more accessible:
            </Text>
            <View style={styles.discountGrid}>
              <View style={styles.discountCard}>
                <Text style={styles.discountPercent}>5%</Text>
                <Text style={styles.discountDesc}>Discount for 2 courses</Text>
              </View>
              <View style={styles.discountCard}>
                <Text style={styles.discountPercent}>10%</Text>
                <Text style={styles.discountDesc}>Discount for 3 courses</Text>
              </View>
              <View style={styles.discountCard}>
                <Text style={styles.discountPercent}>15%</Text>
                <Text style={styles.discountDesc}>Discount for 4+ courses</Text>
              </View>
            </View>
            <Text style={styles.discountNote}>
              All fees include 15% VAT. Discounts are applied before VAT calculation.
            </Text>
          </View>

          {/* Personal Information */}
          <View style={styles.formSection}>
            <Text style={styles.formSectionTitle}>Your Information</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Full Name"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.formInput}
              placeholder="Phone Number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            <TextInput
              style={styles.formInput}
              placeholder="Email Address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Six-Month Courses */}
          <View style={styles.formSection}>
            <Text style={styles.formSectionTitle}>Six-Month Courses (R1500 each)</Text>
            {sixMonthCourses.map((course) => {
              const isSelected = selectedCourses.includes(course.id);
              return (
                <Pressable
                  key={course.id}
                  style={[styles.checkboxItem, isSelected && styles.checkboxItemSelected]}
                  onPress={() => toggleCourseSelection(course.id, course.price, isSelected)}
                >
                  <View style={styles.checkbox}>
                    <View style={[styles.checkboxBox, isSelected && styles.checkboxBoxSelected]}>
                      {isSelected && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                  </View>
                  <View style={styles.checkboxLabel}>
                    <Text style={styles.courseName}>{course.title}</Text>
                    <Text style={styles.coursePrice}>R{course.price}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Six-Week Courses */}
          <View style={styles.formSection}>
            <Text style={styles.formSectionTitle}>Six-Week Courses (R750 each)</Text>
            {sixWeekCourses.map((course) => {
              const isSelected = selectedCourses.includes(course.id);
              return (
                <Pressable
                  key={course.id}
                  style={[styles.checkboxItem, isSelected && styles.checkboxItemSelected]}
                  onPress={() => toggleCourseSelection(course.id, course.price, isSelected)}
                >
                  <View style={styles.checkbox}>
                    <View style={[styles.checkboxBox, isSelected && styles.checkboxBoxSelected]}>
                      {isSelected && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                  </View>
                  <View style={styles.checkboxLabel}>
                    <Text style={styles.courseName}>{course.title}</Text>
                    <Text style={styles.coursePrice}>R{course.price}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Calculate Button */}
          <View style={styles.buttonContainer}>
            <Pressable
              style={({ hovered }: PressableState) => [styles.calculateButton, hovered && styles.calculateButtonHover]}
              onPress={handleCalculate}
            >
              <Icon name="calculator" size={20} color="#fff" style={styles.buttonIcon} />
              <Text style={styles.calculateButtonText}>Calculate Total Fees</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerGrid}>
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Empowering the Nation</Text>
            <Text style={styles.footerText}>Transforming lives through skills development and education since 2018.</Text>
            <View style={styles.socialLinks}>
              <TouchableOpacity style={styles.socialLink} onPress={() => openLink('https://facebook.com')}>
                <Icon name="facebook-f" size={16} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialLink} onPress={() => openLink('https://twitter.com')}>
                <Icon name="twitter" size={16} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialLink} onPress={() => openLink('https://instagram.com')}>
                <Icon name="instagram" size={16} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialLink} onPress={() => openLink('https://linkedin.com')}>
                <Icon name="linkedin" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Quick Links</Text>
            <Pressable onPress={() => handleNavigation('Home')}>
              {({ hovered }: PressableState) => <Text style={[styles.footerLink, hovered && styles.footerLinkHover]}>Home</Text>}
            </Pressable>
            <Pressable onPress={() => handleNavigation('SixMonthCourses')}>
              {({ hovered }: PressableState) => <Text style={[styles.footerLink, hovered && styles.footerLinkHover]}>Six-Month Courses</Text>}
            </Pressable>
            <Pressable onPress={() => handleNavigation('SixWeekCourses')}>
              {({ hovered }: PressableState) => <Text style={[styles.footerLink, hovered && styles.footerLinkHover]}>Six-Week Courses</Text>}
            </Pressable>
            <Pressable onPress={() => handleNavigation('CourseSelection')}>
              {({ hovered }: PressableState) => <Text style={[styles.footerLink, hovered && styles.footerLinkHover]}>Course Selection</Text>}
            </Pressable>
            <Pressable onPress={() => handleNavigation('Contact')}>
              {({ hovered }: PressableState) => <Text style={[styles.footerLink, hovered && styles.footerLinkHover]}>Contact Us</Text>}
            </Pressable>
          </View>
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Contact Info</Text>
            <Text style={styles.contactInfoItem}>
              <Icon name="map-marker" size={16} color="#CFB53B" /> 123 Education St, Johannesburg, South Africa
            </Text>
            <Text style={styles.contactInfoItem}>
              <Icon name="phone" size={16} color="#CFB53B" /> +27 11 123 4567
            </Text>
            <Text style={styles.contactInfoItem}>
              <Icon name="envelope" size={16} color="#CFB53B" /> info@empoweringthenation.org.za
            </Text>
          </View>
        </View>
        <View style={styles.copyright}>
          <Text style={styles.copyrightText}>&copy; 2025 Empowering the Nation. All rights reserved.</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffffff',
  },
  topBar: {
    backgroundColor: '#004225',
    paddingVertical: 8,
    paddingHorizontal: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    minHeight: 40,
    zIndex: 1000,
  },
  topBarText: {
    color: '#fff',
    fontSize: 15,
    left: 120,
    top: 8,
  },
  topBarLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topBarLinkText: {
    color: '#fff',
    fontSize: 15,
    marginLeft: 15,
    right: 200,
    top: 8,
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  logoContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 60,
    height: 60,
    marginRight: 15,
    left: 10,
  },
  orgName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#004225',
    left: 10,
  },
  navMenu: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    maxWidth: '60%',
  },
  navLinkContainer: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 4,
    marginRight: 10,
    marginHorizontal: 5,
    height: 25,
  },
  navLinkHoverActive: {
    backgroundColor: '#e6f0f7',
  },
  navLink: {
    fontSize: 18,
    color: '#000000ff',
    fontWeight: '500',
    marginHorizontal: 25,
  },
  navLinkTextHoverActive: {
    color: '#1F6357',
  },
  breadcrumb: {
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  breadcrumbContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breadcrumbLink: {
    fontSize: 14,
    color: '#004225',
    fontWeight: '500',
  },
  breadcrumbSeparator: {
    fontSize: 14,
    color: '#6c757d',
    marginHorizontal: 5,
  },
  breadcrumbCurrent: {
    fontSize: 14,
    color: '#000000ff',
  },
  section: {
    padding: 20,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000ff',
    textAlign: 'center',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 4,
    borderBottomColor: '#CFB53B',
    alignSelf: 'center',
    width: '50%',
  },
  introText: {
    fontSize: 18,
    color: '#002a18',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 26,
    maxWidth: 800,
  },
  // Form Styles
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    padding: 30,
    marginBottom: 20,
    width: '100%',
    maxWidth: 800,
  },
  formSection: {
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  formSectionTitle: {
    fontSize: 22,
    color: '#004225',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#CFB53B',
  },
  formInput: {
    width: '100%',
    padding: 15,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 4,
    fontSize: 18,
    marginBottom: 15,
  },
  // Checkbox Styles
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  checkboxItemSelected: {
    backgroundColor: '#e6f0f7',
  },
  checkbox: {
    marginRight: 15,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderWidth: 3,
    borderColor: '#004225',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxSelected: {
    backgroundColor: '#004225',
  },
  checkmark: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  checkboxLabel: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  courseName: {
    fontSize: 18,
    fontWeight: '500',
    color: '#002a18',
  },
  coursePrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#CFB53B',
  },
  // Button Styles
  buttonContainer: {
    alignItems: 'center',
  },
  calculateButton: {
    backgroundColor: '#004225',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    width: 300,
    height: 60,
  },
  calculateButtonHover: {
    backgroundColor: '#002a18',
  },
  buttonIcon: {
    marginRight: 12,
  },
  calculateButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  // Discount Section - MOVED INSIDE FORM CONTAINER
  discountSection: {
    backgroundColor: 'rgba(207, 181, 59, 0.1)',
    padding: 30,
    marginBottom: 30,
    borderRadius: 8,
    alignItems: 'center',
  },
  discountSectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000ff',
    textAlign: 'center',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 4,
    borderBottomColor: '#CFB53B',
    alignSelf: 'center',
    width: '100%',
  },
  discountText: {
    fontSize: 16,
    color: '#002a18',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
    maxWidth: 800,
  },
  discountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
    marginBottom: 20,
    width: '100%',
  },
  discountCard: {
    backgroundColor: '#004225',
    padding: 20,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    minWidth: 150,
    flex: 1,
    maxWidth: 200,
  },
  discountPercent: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#CFB53B',
    marginBottom: 8,
  },
  discountDesc: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 20,
  },
  discountNote: {
    fontSize: 14,
    color: '#002a18',
    textAlign: 'center',
    fontStyle: 'italic',
    maxWidth: 800,
  },
  // Footer Styles
  footer: {
    backgroundColor: '#002a18',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  footerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  footerColumn: {
    marginBottom: 20,
    flex: 1,
    minWidth: 250,
    left: 100,
    right: 100,
  },
  footerHeading: {
    color: '#fff',
    marginBottom: 20,
    paddingBottom: 10,
    fontSize: 18,
    fontWeight: 'bold',
    borderBottomWidth: 3,
    borderBottomColor: '#CFB53B',
    width: 200,
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 20,
    marginBottom: 5,
  },
  socialLinks: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 12,
  },
  socialLink: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLink: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  footerLinkHover: {
    color: '#CFB53B',
  },
  contactInfoItem: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 20,
    marginBottom: 15,
  },
  copyright: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 20,
    marginTop: 10,
  },
  copyrightText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  // Dropdown styles - UPDATED TO MATCH HOMESCREEN
  dropdownContainer: {
    position: 'relative',
    zIndex: 1001,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
    right: 200,
    top: 8,
  },
  dropdownCaret: {
    marginLeft: 5,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 35,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    minWidth: 120,
    borderWidth: 1,
    borderColor: '#eee',
    zIndex: 1002,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#004225',
    fontWeight: '500',
  },
});

export default CourseSelectionScreen;